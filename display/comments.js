import { supabaseCommentsConfig } from "./comments-config.js?v=2";

const form = document.querySelector("#comment-form");
const nameInput = document.querySelector("#comment-name");
const messageInput = document.querySelector("#comment-message");
const avatarInput = document.querySelector("#comment-avatar");
const avatarPreview = document.querySelector("#comment-avatar-preview");
const avatarPreviewStatus = document.querySelector("#comment-avatar-preview-status");
const honeypotInput = form.elements.namedItem("website");
const submitButton = document.querySelector("#comment-submit");
const commentsStatus = document.querySelector("#comments-status");
const commentsList = document.querySelector("#comments-list");

const nameCookie = "psa206-comment-name";
const avatarCookie = "psa206-comment-avatar";
const cookiePath = new URL(".", window.location.href).pathname;
const cookieLifetime = 60 * 60 * 24 * 365;
const maxAvatarSize = 2 * 1024 * 1024;
const avatarTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);
const avatarPathPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;
const defaultAvatarUrl = new URL("./assets/default-avatar.svg", import.meta.url).href;

function readCookie(name) {
  const cookiePrefix = `${name}=`;
  const cookie = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(cookiePrefix));

  if (!cookie) {
    return undefined;
  }

  try {
    return decodeURIComponent(cookie.slice(cookiePrefix.length));
  } catch (error) {
    console.warn("Não foi possível ler um cookie de perfil.", error);
    return undefined;
  }
}

function writeCookie(name, value) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    `${name}=${encodeURIComponent(value)}; Max-Age=${cookieLifetime}; ` +
    `Path=${cookiePath}; SameSite=Lax${secure}`;
  return readCookie(name) === value;
}

function removeCookie(name) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    `${name}=; Max-Age=0; Path=${cookiePath}; SameSite=Lax${secure}`;
  return readCookie(name) === undefined;
}

function saveProfile(name, avatarPath) {
  const nameSaved = writeCookie(nameCookie, name);
  const avatarSaved = avatarPath
    ? writeCookie(avatarCookie, avatarPath)
    : removeCookie(avatarCookie);
  return nameSaved && avatarSaved;
}

function createSupabaseConfiguration() {
  const projectUrl = supabaseCommentsConfig.url.trim();
  const anonKey = supabaseCommentsConfig.anonKey.trim();
  const avatarBucket = supabaseCommentsConfig.avatarBucket.trim();
  if (!projectUrl || !anonKey || !avatarBucket) {
    return undefined;
  }

  const parsedUrl = new URL(projectUrl);
  if (parsedUrl.protocol !== "https:" && parsedUrl.hostname !== "localhost") {
    throw new Error("A URL do Supabase deve usar HTTPS.");
  }
  if (!/^[a-z0-9-]+$/.test(avatarBucket)) {
    throw new Error("O nome do bucket de avatares é inválido.");
  }

  return {
    anonKey,
    avatarBucket,
    origin: parsedUrl.origin,
    commentsEndpoint: new URL("/rest/v1/comments", parsedUrl.origin),
  };
}

const rememberedName = readCookie(nameCookie) ?? "";
if (rememberedName.length <= 50) {
  nameInput.value = rememberedName;
} else {
  removeCookie(nameCookie);
}

let rememberedAvatarPath = readCookie(avatarCookie) ?? "";
if (!avatarPathPattern.test(rememberedAvatarPath)) {
  rememberedAvatarPath = "";
  removeCookie(avatarCookie);
}

let supabase;
let configurationError;
try {
  supabase = createSupabaseConfiguration();
} catch (error) {
  console.error("Configuração inválida do Supabase para comentários.", error);
  configurationError = error;
}

let previewObjectUrl;

function clearObjectUrl() {
  if (previewObjectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = undefined;
  }
}

function setAvatarPreview(source, status) {
  clearObjectUrl();
  if (source) {
    avatarPreview.src = source;
    avatarPreview.hidden = false;
  } else {
    avatarPreview.removeAttribute("src");
    avatarPreview.hidden = true;
  }
  avatarPreviewStatus.textContent = status;
}

function publicAvatarUrl(path) {
  const encodedBucket = encodeURIComponent(supabase.avatarBucket);
  const encodedPath = encodeURIComponent(path);
  return new URL(
    `/storage/v1/object/public/${encodedBucket}/${encodedPath}`,
    supabase.origin,
  ).href;
}

function showRememberedAvatar() {
  if (rememberedAvatarPath && supabase) {
    setAvatarPreview(
      publicAvatarUrl(rememberedAvatarPath),
      "Foto salva neste navegador. Escolha outra para substituí-la.",
    );
  } else {
    setAvatarPreview(undefined, "PNG, JPG ou WebP; até 2 MB.");
  }
}

avatarPreview.addEventListener("error", () => {
  avatarPreview.hidden = true;
  avatarPreviewStatus.textContent = "Não foi possível carregar a foto de perfil.";
});

avatarInput.addEventListener("change", () => {
  const file = avatarInput.files?.[0];
  if (!file) {
    showRememberedAvatar();
    return;
  }

  if (!avatarTypes.has(file.type)) {
    avatarInput.value = "";
    commentsStatus.textContent = "Escolha uma imagem PNG, JPG ou WebP.";
    showRememberedAvatar();
    return;
  }
  if (file.size > maxAvatarSize) {
    avatarInput.value = "";
    commentsStatus.textContent = "A imagem deve ter no máximo 2 MB.";
    showRememberedAvatar();
    return;
  }

  clearObjectUrl();
  previewObjectUrl = URL.createObjectURL(file);
  avatarPreview.src = previewObjectUrl;
  avatarPreview.hidden = false;
  avatarPreviewStatus.textContent = `${file.name} selecionada.`;
  commentsStatus.textContent = "";
});

function requestSupabase(path, options = {}) {
  return fetch(path, {
    ...options,
    headers: {
      apikey: supabase.anonKey,
      ...options.headers,
    },
  }).then(async (response) => {
    if (!response.ok) {
      const details = await response.text();
      throw new Error(
        `Supabase respondeu HTTP ${response.status}${details ? `: ${details}` : ""}`,
      );
    }
    return response;
  });
}

function createCommentAvatar(comment) {
  const avatar = document.createElement("div");
  avatar.className = "comment-avatar";

  let avatarUrl = defaultAvatarUrl;
  if (comment.avatar_path !== null && comment.avatar_path !== undefined) {
    if (
      typeof comment.avatar_path !== "string"
      || !avatarPathPattern.test(comment.avatar_path)
    ) {
      throw new Error("O Supabase retornou um caminho de foto inválido.");
    }
    avatarUrl = publicAvatarUrl(comment.avatar_path);
  }

  const image = document.createElement("img");
  image.alt = "";
  image.loading = "lazy";
  image.addEventListener("error", () => {
    if (image.src === defaultAvatarUrl) {
      image.remove();
    } else {
      image.src = defaultAvatarUrl;
    }
  });
  image.src = avatarUrl;
  avatar.append(image);
  return avatar;
}

function createCommentElement(comment) {
  if (
    typeof comment.name !== "string"
    || typeof comment.message !== "string"
    || typeof comment.created_at !== "string"
  ) {
    throw new Error("O Supabase retornou um comentário inválido.");
  }

  const article = document.createElement("article");
  article.className = "comment-entry";

  const authorContent = document.createElement("div");
  authorContent.className = "comment-entry-content";
  const heading = document.createElement("div");
  heading.className = "comment-entry-heading";

  const author = document.createElement("strong");
  author.textContent = comment.name;

  const date = new Date(comment.created_at);
  if (Number.isNaN(date.getTime())) {
    throw new Error("O Supabase retornou uma data de comentário inválida.");
  }

  const timestamp = document.createElement("time");
  timestamp.dateTime = date.toISOString();
  timestamp.textContent = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);

  const message = document.createElement("p");
  message.textContent = comment.message;
  heading.append(author, timestamp);
  authorContent.append(heading, message);
  article.append(createCommentAvatar(comment), authorContent);
  return article;
}

async function loadComments(quiet = false) {
  const endpoint = new URL(supabase.commentsEndpoint);
  endpoint.search = new URLSearchParams({
    select: "name,message,created_at,avatar_path",
    order: "created_at.desc",
    limit: "50",
  }).toString();

  if (!quiet) {
    commentsStatus.textContent = "Carregando comentários...";
  }
  const response = await requestSupabase(endpoint);
  const comments = await response.json();
  if (!Array.isArray(comments)) {
    throw new Error("O Supabase retornou uma lista de comentários inválida.");
  }

  commentsList.replaceChildren(...comments.map(createCommentElement));
  if (!quiet) {
    commentsStatus.textContent = comments.length === 0
      ? "Ainda não há comentários."
      : `${comments.length} comentário${comments.length === 1 ? "" : "s"}.`;
  }
}

async function uploadAvatar(file) {
  const extension = avatarTypes.get(file.type);
  if (!extension || file.size > maxAvatarSize) {
    throw new Error("A imagem precisa ser PNG, JPG ou WebP e ter até 2 MB.");
  }

  const path = `${crypto.randomUUID()}.${extension}`;
  const target = new URL(
    `/storage/v1/object/${encodeURIComponent(supabase.avatarBucket)}/${path}`,
    supabase.origin,
  );
  await requestSupabase(target, {
    method: "POST",
    headers: { "Content-Type": file.type },
    body: file,
  });
  return path;
}

if (!supabase) {
  submitButton.disabled = true;
  commentsStatus.textContent = configurationError
    ? "Configuração inválida. Revise a URL, o bucket e a chave pública do Supabase."
    : "Comentários ainda não configurados. O administrador precisa conectar o Supabase.";
} else {
  showRememberedAvatar();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (!name || name.length > 50 || !message || message.length > 1000) {
      commentsStatus.textContent =
        "Informe um nome (até 50 caracteres) e uma mensagem (até 1000 caracteres).";
      return;
    }
    if (honeypotInput.value.trim()) {
      commentsStatus.textContent = "Comentário não enviado.";
      return;
    }

    const selectedAvatar = avatarInput.files?.[0];
    if (
      selectedAvatar
      && (!avatarTypes.has(selectedAvatar.type) || selectedAvatar.size > maxAvatarSize)
    ) {
      commentsStatus.textContent = "Escolha uma imagem PNG, JPG ou WebP de até 2 MB.";
      return;
    }

    submitButton.disabled = true;
    let avatarPath = rememberedAvatarPath || null;
    let avatarUploaded = false;

    try {
      if (selectedAvatar) {
        commentsStatus.textContent = "Enviando foto de perfil...";
        avatarPath = await uploadAvatar(selectedAvatar);
        avatarUploaded = true;
      }

      commentsStatus.textContent = "Enviando comentário...";
      await requestSupabase(supabase.commentsEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({ name, message, avatar_path: avatarPath }),
      });
    } catch (error) {
      console.error("Não foi possível publicar o comentário.", error);
      commentsStatus.textContent = avatarUploaded
        ? "Não foi possível publicar. A foto enviada pode ter ficado armazenada sem comentário."
        : "Não foi possível enviar o comentário. Tente novamente mais tarde.";
      submitButton.disabled = false;
      return;
    }

    form.reset();
    rememberedAvatarPath = avatarPath ?? "";
    const profileSaved = saveProfile(name, rememberedAvatarPath);
    showRememberedAvatar();

    try {
      await loadComments(true);
      commentsStatus.textContent = profileSaved
        ? "Comentário publicado."
        : "Comentário publicado, mas não foi possível salvar o perfil neste navegador.";
    } catch (error) {
      console.error("O comentário foi salvo, mas a lista não foi atualizada.", error);
      commentsStatus.textContent =
        "Comentário salvo. Recarregue a página para atualizar a lista.";
    } finally {
      submitButton.disabled = false;
    }
  });

  loadComments().catch((error) => {
    console.error("Não foi possível carregar os comentários.", error);
    commentsStatus.textContent =
      "Não foi possível carregar os comentários. Tente recarregar a página.";
  });
}
