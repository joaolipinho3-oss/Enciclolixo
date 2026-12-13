export async function requestCloudinaryUploadIntent(url, payload = {}) {
  const response = await fetch(url, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.e || "Não foi possível preparar o envio do arquivo.");
  }
  if (
    !data.upload_url ||
    !data.api_key ||
    !data.signature ||
    !data.upload_token ||
    !data.public_id ||
    !data.upload_preset ||
    !Number.isInteger(data.timestamp) ||
    !["image", "video"].includes(data.resource_type)
  ) {
    throw new Error("A API retornou uma autorização de upload incompleta.");
  }
  return data;
}

export async function uploadFileToCloudinary(file, intent) {
  const uploadUrl = new URL(intent.upload_url);
  if (
    uploadUrl.protocol !== "https:" ||
    uploadUrl.hostname !== "api.cloudinary.com"
  ) {
    throw new Error("O endereço de upload do Cloudinary é inválido.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", intent.api_key);
  formData.append("timestamp", String(intent.timestamp));
  formData.append("public_id", intent.public_id);
  formData.append("upload_preset", intent.upload_preset);
  formData.append("overwrite", String(intent.overwrite));
  formData.append("signature", intent.signature);

  const response = await fetch(uploadUrl, {
    method: "POST",
    body: formData,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      data.error?.message || "O Cloudinary não aceitou o arquivo enviado.",
    );
  }
  if (
    data.public_id !== intent.public_id ||
    data.resource_type !== intent.resource_type
  ) {
    throw new Error("O Cloudinary retornou um arquivo diferente do autorizado.");
  }
  return data;
}
