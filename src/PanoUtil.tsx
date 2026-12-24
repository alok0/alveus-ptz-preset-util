const toRad = Math.PI / 180;
const toDeg = 180 / Math.PI;
/**
 * mouseZoomCenter computes the new view center so that the panorama point under the
 * cursor keeps the exact same screen position
 */
export const mouseZoomCenter = (
  centerPitch: number,
  centerYaw: number,
  cursorPitch: number,
  cursorYaw: number,
  currentFov: number,
  newFov: number,
): [pitch: number, yaw: number] => {
  const lat0 = centerPitch * toRad;
  const lon0 = centerYaw * toRad;
  const lat1 = cursorPitch * toRad;
  const lon1 = cursorYaw * toRad;

  // Angular distance between the center and the cursor.
  const cosGamma =
    Math.sin(lat0) * Math.sin(lat1) +
    Math.cos(lat0) * Math.cos(lat1) * Math.cos(lon1 - lon0);
  const gamma = Math.acos(Math.min(1, Math.max(-1, cosGamma)));

  // Angular distance needed to keep the cursor on the same screen pixel.
  const k = Math.tan((newFov * toRad) / 2) / Math.tan((currentFov * toRad) / 2);
  const newGamma = Math.atan2(k * Math.sin(gamma), Math.cos(gamma));

  const delta = gamma - newGamma;
  if (delta === 0 || gamma === 0) {
    return [centerPitch, centerYaw];
  }

  // Initial bearing from the center towards the cursor.
  const dLon = lon1 - lon0;
  const bearing = Math.atan2(
    Math.sin(dLon) * Math.cos(lat1),
    Math.cos(lat0) * Math.sin(lat1) -
      Math.sin(lat0) * Math.cos(lat1) * Math.cos(dLon),
  );

  // Destination reached by traveling `delta` along that great circle.
  const newLat = Math.asin(
    Math.sin(lat0) * Math.cos(delta) +
      Math.cos(lat0) * Math.sin(delta) * Math.cos(bearing),
  );
  const newLon =
    lon0 +
    Math.atan2(
      Math.sin(bearing) * Math.sin(delta) * Math.cos(lat0),
      Math.cos(delta) - Math.sin(lat0) * Math.sin(newLat),
    );

  return [newLat * toDeg, ((newLon * toDeg + 540) % 360) - 180];
};
