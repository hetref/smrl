export async function generateQrDataUrl(url, options) {
  const { default: QRCode } = await import("qrcode");
  return QRCode.toDataURL(url, options);
}
