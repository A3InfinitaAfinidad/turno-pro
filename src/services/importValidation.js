export const IMPORT_LIMITS = {
  maxBytes: 10 * 1024 * 1024,
  maxPages: 10,
  acceptedTypes: ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"],
}

export const validateImportFile = (file) => {
  if (!file) throw new Error("Selecciona un archivo.")
  const extension = file.name.toLowerCase().split(".").pop()
  const acceptedExtensions = ["pdf", "jpg", "jpeg", "png", "webp", "heic", "heif"]
  if (!IMPORT_LIMITS.acceptedTypes.includes(file.type) && !acceptedExtensions.includes(extension)) {
    throw new Error("Formato no compatible. Usa PDF, JPG, PNG, WEBP o HEIC.")
  }
  if (file.size > IMPORT_LIMITS.maxBytes) {
    throw new Error("El archivo supera el límite de 10 MB.")
  }
  return file
}
