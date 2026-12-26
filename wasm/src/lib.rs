use std::alloc::{alloc, dealloc, Layout};
use std::slice;

/// Allocate `size` bytes aligned to 8 bytes in linear memory.
#[no_mangle]
pub extern "C" fn wasm_alloc(size: usize) -> *mut u8 {
    if size == 0 {
        return std::ptr::null_mut();
    }
    let layout = match Layout::from_size_align(size, 8) {
        Ok(l) => l,
        Err(_) => return std::ptr::null_mut(),
    };
    unsafe { alloc(layout) }
}

/// Free a buffer previously returned by `wasm_alloc`.
#[no_mangle]
pub extern "C" fn wasm_free(ptr: *mut u8, size: usize) {
    if ptr.is_null() || size == 0 {
        return;
    }
    if let Ok(layout) = Layout::from_size_align(size, 8) {
        unsafe { dealloc(ptr, layout) };
    }
}

#[inline]
fn clamp_f32(v: f32, lo: f32, hi: f32) -> f32 {
    if v < lo {
        lo
    } else if v > hi {
        hi
    } else {
        v
    }
}

#[inline]
fn pack_norm_component(v: f32) -> u32 {
    let clamped = clamp_f32(v, -1.0, 1.0);
    // Match JavaScript Math.round(x * 511) & 1023 semantics (round half toward +inf)
    let rounded = (clamped * 511.0 + 0.5).floor() as i32;
    (rounded as u32) & 0x3FF
}

#[inline]
fn pack_u8_unit(v: f32) -> u8 {
    (clamp_f32(v, 0.0, 1.0) * 255.0) as u8
}

/// Pack interleaved 32-byte WebGL 2 vertices:
/// - bytes  0..12: f32x3 position (x, y, z)
/// - bytes 12..16: INT_2_10_10_10_REV normal (nx, ny, nz)
/// - bytes 16..24: f32x2 uv (or 0.0, 0.0 if `has_uv == 0`)
/// - bytes 24..28: u8x4 material (id, ao*255, rough*255, flags)
/// - bytes 28..32: u8x4 color/emissive (r*255, g*255, b*255, a*255)
///
/// Returns 1 if any vertex matched `mat_a`, `mat_b`, or `mat_c`; 0 otherwise.
#[no_mangle]
pub unsafe extern "C" fn boot_pack_vertices_32(
    count: usize,
    pos_ptr: *const f32,
    norm_ptr: *const f32,
    uv_ptr: *const f32,
    mat_ptr: *const f32,
    col_ptr: *const f32,
    has_uv: i32,
    mat_a: i32,
    mat_b: i32,
    mat_c: i32,
    out_ptr: *mut u8,
    used_mask_ptr: *mut u8,
) -> i32 {
    if count == 0 || pos_ptr.is_null() || norm_ptr.is_null() || mat_ptr.is_null() || col_ptr.is_null() || out_ptr.is_null() {
        return 0;
    }

    let pos = slice::from_raw_parts(pos_ptr, count * 3);
    let norm = slice::from_raw_parts(norm_ptr, count * 3);
    let uv = if has_uv != 0 && !uv_ptr.is_null() {
        Some(slice::from_raw_parts(uv_ptr, count * 2))
    } else {
        None
    };
    let mat = slice::from_raw_parts(mat_ptr, count * 4);
    let col = slice::from_raw_parts(col_ptr, count * 4);
    let out = slice::from_raw_parts_mut(out_ptr, count * 32);
    let mut used_mask = if !used_mask_ptr.is_null() {
        Some(slice::from_raw_parts_mut(used_mask_ptr, 256))
    } else {
        None
    };

    let mut matched = 0i32;

    for i in 0..count {
        let base = i * 32;
        let p3 = i * 3;
        let m4 = i * 4;

        out[base..base + 4].copy_from_slice(&pos[p3].to_le_bytes());
        out[base + 4..base + 8].copy_from_slice(&pos[p3 + 1].to_le_bytes());
        out[base + 8..base + 12].copy_from_slice(&pos[p3 + 2].to_le_bytes());

        let packed_n = pack_norm_component(norm[p3])
            | (pack_norm_component(norm[p3 + 1]) << 10)
            | (pack_norm_component(norm[p3 + 2]) << 20);
        out[base + 12..base + 16].copy_from_slice(&packed_n.to_le_bytes());

        if let Some(uvs) = uv {
            let u2 = i * 2;
            out[base + 16..base + 20].copy_from_slice(&uvs[u2].to_le_bytes());
            out[base + 20..base + 24].copy_from_slice(&uvs[u2 + 1].to_le_bytes());
        } else {
            out[base + 16..base + 24].fill(0);
        }

        let mat_id_f = mat[m4];
        let mat_id_i = mat_id_f as i32;
        let mat_id_u8 = (mat_id_i & 0xFF) as u8;

        if matched == 0 && (mat_id_i == mat_a || mat_id_i == mat_b || mat_id_i == mat_c) {
            matched = 1;
        }
        if let Some(mask) = used_mask.as_deref_mut() {
            mask[mat_id_u8 as usize] = 1;
        }

        out[base + 24] = mat_id_u8;
        out[base + 25] = pack_u8_unit(mat[m4 + 1]);
        out[base + 26] = pack_u8_unit(mat[m4 + 2]);
        out[base + 27] = (mat[m4 + 3] as i32 & 0xFF) as u8;

        out[base + 28] = pack_u8_unit(col[m4]);
        out[base + 29] = pack_u8_unit(col[m4 + 1]);
        out[base + 30] = pack_u8_unit(col[m4 + 2]);
        out[base + 31] = pack_u8_unit(col[m4 + 3]);
    }

    matched
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn packs_vertex_32_bytes_accurately() {
        let pos = [1.5f32, -2.25, 3.0];
        let norm = [0.0f32, 1.0, -1.0];
        let uv = [0.25f32, 0.75];
        let mat = [20.0f32, 0.5, 1.0, 3.0];
        let col = [1.0f32, 0.5, 0.0, 0.25];
        let mut out = [0u8; 32];
        let mut mask = [0u8; 256];

        let hit = unsafe {
            boot_pack_vertices_32(
                1,
                pos.as_ptr(),
                norm.as_ptr(),
                uv.as_ptr(),
                mat.as_ptr(),
                col.as_ptr(),
                1,
                7,
                20,
                -1,
                out.as_mut_ptr(),
                mask.as_mut_ptr(),
            )
        };

        assert_eq!(hit, 1);
        assert_eq!(mask[20], 1);
        assert_eq!(f32::from_le_bytes(out[0..4].try_into().unwrap()), 1.5);
        assert_eq!(f32::from_le_bytes(out[4..8].try_into().unwrap()), -2.25);
        assert_eq!(f32::from_le_bytes(out[8..12].try_into().unwrap()), 3.0);
        let pn = u32::from_le_bytes(out[12..16].try_into().unwrap());
        assert_eq!(pn & 0x3FF, 0);
        assert_eq!((pn >> 10) & 0x3FF, 511);
        assert_eq!((pn >> 20) & 0x3FF, (-511i32 as u32) & 0x3FF);
        assert_eq!(out[24], 20);
        assert_eq!(out[25], 127);
        assert_eq!(out[26], 255);
        assert_eq!(out[27], 3);
        assert_eq!(out[28], 255);
        assert_eq!(out[29], 127);
        assert_eq!(out[30], 0);
        assert_eq!(out[31], 63);
    }
}
