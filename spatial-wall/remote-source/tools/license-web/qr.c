// SPDX-License-Identifier: MIT
// Copyright (C) 2026 8796n <info@8796.jp>

#include "quirc_internal.h"
#include <string.h>

// Same scan size as the PC's read_license_qr_png. This Wasm module uses
// quirc's default in-place pixel format and a fixed workspace, without libc.
enum { MAX_SIDE = 768 };
_Static_assert(QUIRC_PIXEL_ALIAS_IMAGE, "quirc must use the image as its pixel buffer");
uint8_t frame[MAX_SIDE * MAX_SIDE * 4];

int scan(int width, int height)
{
	if (width < 1 || width > MAX_SIDE || height < 1 || height > MAX_SIDE)
		return 0;

	struct quirc_flood_fill_vars work[MAX_SIDE];
	struct quirc q = {
		.image = frame, .w = width, .h = height,
		.flood_fill_vars = work, .num_flood_fill_vars = MAX_SIDE,
	};
	uint8_t *gray = quirc_begin(&q, NULL, NULL);
	for (int i = 0; i < width * height; ++i) {
		// Canvas RGBA is unpremultiplied. Composite onto white as on the PC.
		const uint8_t *p = frame + 4 * i;
		int y = (77 * p[0] + 150 * p[1] + 29 * p[2]) >> 8;
		gray[i] = 255 - (255 - y) * p[3] / 255;
	}
	quirc_end(&q);

	// Preserve the entire pixel buffer until all candidates have been checked.
	// False geometric candidates are common, but two readable symbols are ambiguous.
	uint8_t payload[QUIRC_MAX_PAYLOAD];
	int size = 0;
	for (int i = 0; i < q.num_grids; ++i) {
		struct quirc_code code;
		struct quirc_data data;
		quirc_extract(&q, i, &code);
		if (quirc_decode(&code, &data) != QUIRC_SUCCESS)
			continue;
		if (size || data.payload_len < 1 || data.payload_len > QUIRC_MAX_PAYLOAD)
			return 0;
		size = data.payload_len;
		memcpy(payload, data.payload, size);
	}
	memcpy(frame, payload, size);
	return size;
}
