import { supabaseCommentsConfig } from "./comments-config.js?v=2";
import { getSiteLanguage, translate as t } from "./site-language.js";

const form = document.querySelector("#comment-form");
const nameInput = document.querySelector("#comment-name");
const messageInput = document.querySelector("#comment-message");
const avatarInput = document.querySelector("#comment-avatar");
const avatarPreview = document.querySelector("#comment-avatar-preview");
const avatarPreviewStatus = document.querySelector("#comment-avatar-preview-status");
const submitButton = document.querySelector("#comment-submit");
const commentsStatus = document.querySelector("#comments-status");
const commentsList = document.querySelector("#comments-list");
const pagination = document.querySelector("#comments-pagination");
const previousPageButton = document.querySelector("#comments-previous");
const nextPageButton = document.querySelector("#comments-next");
const pageStatus = document.querySelector("#comments-page-status");
const githubLoginButton = document.querySelector("#comment-github-login");
const githubLogoutButton = document.querySelector("#comment-github-logout");
const authStatus = document.querySelector("#comment-auth-status");

const nameCookie = "psa206-comment-name";
const avatarCookie = "psa206-comment-avatar";
const cookiePath = new URL(".", window.location.href).pathname;
const cookieLifetime = 60 * 60 * 24 * 365;
const maxAvatarSize = 2 * 1024 * 1024;
const pageSize = 15;
const replyPreviewLimit = 3;
const maxRestRows = 1000;
const voterIdStorageKey = "psa206-comment-voter-id";
const likedIdsStorageKey = "psa206-liked-comment-ids";
const avatarTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);
const avatarPathPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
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

let authClient;
let authSession;
let authInitializationError;
let isCommentAdmin = false;
if (supabase) {
  try {
    const { createClient } = await import(
      "https://esm.sh/@supabase/supabase-js@2.49.1"
    );
    authClient = createClient(
      supabaseCommentsConfig.url,
      supabaseCommentsConfig.anonKey,
      {
        auth: {
          autoRefreshToken: true,
          detectSessionInUrl: true,
          persistSession: true,
        },
      },
    );
    const { data, error } = await authClient.auth.getSession();
    if (error) {
      throw error;
    }
    authSession = data.session;
  } catch (error) {
    console.error("Não foi possível inicializar o login com GitHub.", error);
    authInitializationError = error;
  }
}

class SupabaseRequestError extends Error {
  constructor(status, details) {
    super(`Supabase respondeu HTTP ${status}${details ? `: ${details}` : ""}`);
    this.name = "SupabaseRequestError";
    this.status = status;
    this.details = details;
  }
}

function apiEndpoint(path) {
  return new URL(`/rest/v1/${path}`, supabase.origin);
}

async function requestSupabase(path, options = {}) {
  const headers = {
    apikey: supabase.anonKey,
    ...options.headers,
  };
  if (authSession?.access_token) {
    headers.Authorization = `Bearer ${authSession.access_token}`;
  }
  const response = await fetch(path, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const details = await response.text();
    throw new SupabaseRequestError(response.status, details);
  }

  return response;
}

function requiresSchemaUpdate(error) {
  if (error instanceof Error && error.cause) {
    return requiresSchemaUpdate(error.cause);
  }
  if (!(error instanceof SupabaseRequestError)) {
    return false;
  }

  const details = error.details.toLowerCase();
  return ["42703", "42p01", "42883", "pgrst202", "pgrst205"].some((code) =>
    details.includes(code)
  ) || (
    /comments_with_like_counts|top_comment_replies|comment_reply_counts|set_comment_like|avatar_path|parent_id/
      .test(details)
    && /does not exist|could not find|permission denied/.test(details)
  );
}

function schemaUpdateMessage() {
  return "O Supabase precisa ser atualizado. Execute supabase/schema.sql e supabase/github-comment-management.sql no SQL Editor e recarregue a página.";
}

function readLikeIdentity() {
  const storedClientId = localStorage.getItem(voterIdStorageKey);
  let clientId = storedClientId;
  if (!clientId || !uuidPattern.test(clientId)) {
    clientId = crypto.randomUUID();
    localStorage.setItem(voterIdStorageKey, clientId);
    localStorage.removeItem(likedIdsStorageKey);
  }

  const storedLikedIds = localStorage.getItem(likedIdsStorageKey);
  if (!storedLikedIds) {
    return { clientId, likedIds: new Set() };
  }

  const parsedLikedIds = JSON.parse(storedLikedIds);
  if (
    !Array.isArray(parsedLikedIds)
    || parsedLikedIds.some((id) => typeof id !== "string" || !uuidPattern.test(id))
  ) {
    throw new Error("A lista local de curtidas está inválida.");
  }

  return { clientId, likedIds: new Set(parsedLikedIds) };
}

let clientId;
let likedCommentIds = new Set();
let clientIdentityError;
try {
  ({ clientId, likedIds: likedCommentIds } = readLikeIdentity());
} catch (error) {
  console.error("Não foi possível preparar as curtidas neste navegador.", error);
  clientIdentityError = error;
}

let previewObjectUrl;
let currentPage = 1;
let currentComments = [];
let topRepliesByParent = new Map();
let replyCountsByParent = new Map();
let expandedRepliesByParent = new Map();
let expandedReplyIds = new Set();
let replyFormOpenFor;
let totalTopLevelComments = 0;
let loadSequence = 0;
let schemaUpdateRequired = false;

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

function publicAvatarUrlForComment(comment) {
  if (comment.avatar_path === null || comment.avatar_path === undefined) {
    return defaultAvatarUrl;
  }
  if (
    typeof comment.avatar_path !== "string"
    || !avatarPathPattern.test(comment.avatar_path)
  ) {
    throw new Error("O Supabase retornou um caminho de foto inválido.");
  }
  return publicAvatarUrl(comment.avatar_path);
}

function createCommentAvatar(comment) {
  const avatar = document.createElement("div");
  avatar.className = "comment-avatar";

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
  image.src = publicAvatarUrlForComment(comment);
  avatar.append(image);
  return avatar;
}

function validateComment(comment) {
  if (
    typeof comment.id !== "string"
    || !uuidPattern.test(comment.id)
    || typeof comment.name !== "string"
    || typeof comment.message !== "string"
    || typeof comment.created_at !== "string"
    || !Number.isInteger(comment.like_count)
    || comment.like_count < 0
  ) {
    throw new Error("O Supabase retornou um comentário inválido.");
  }

  if (Number.isNaN(new Date(comment.created_at).getTime())) {
    throw new Error("O Supabase retornou uma data de comentário inválida.");
  }
}

function restSelect(endpoint, params, options) {
  endpoint.search = new URLSearchParams(params).toString();
  return requestSupabase(endpoint, options);
}

async function fetchTopLevelComments(page) {
  const endpoint = apiEndpoint("comments_with_like_counts");
  const response = await restSelect(endpoint, {
    select: "id,name,message,avatar_path,parent_id,created_at,like_count,pinned_at",
    parent_id: "is.null",
    order: "pinned_at.desc.nullslast,like_count.desc,created_at.desc",
    limit: String(pageSize),
    offset: String((page - 1) * pageSize),
  }, {
    headers: { Prefer: "count=exact" },
  });
  const totalMatch = response.headers.get("Content-Range")?.match(/\/(\d+)$/);
  if (!totalMatch) {
    throw new Error("O Supabase não informou a quantidade total de comentários.");
  }

  const comments = await response.json();
  if (!Array.isArray(comments)) {
    throw new Error("O Supabase retornou uma lista de comentários inválida.");
  }
  comments.forEach(validateComment);
  return { comments, total: Number(totalMatch[1]) };
}

async function fetchTopReplies(parentIds) {
  if (parentIds.length === 0) {
    return [];
  }

  const endpoint = apiEndpoint("top_comment_replies");
  const response = await restSelect(endpoint, {
    select: "id,name,message,avatar_path,parent_id,created_at,like_count,reply_rank",
    parent_id: `in.(${parentIds.join(",")})`,
    order: "parent_id.asc,reply_rank.asc",
    limit: String(parentIds.length * replyPreviewLimit),
  });
  const replies = await response.json();
  if (!Array.isArray(replies)) {
    throw new Error("O Supabase retornou uma lista de respostas inválida.");
  }
  replies.forEach(validateComment);
  return replies;
}

async function fetchReplyCounts(parentIds) {
  if (parentIds.length === 0) {
    return [];
  }

  const endpoint = apiEndpoint("comment_reply_counts");
  const response = await restSelect(endpoint, {
    select: "parent_id,reply_count",
    parent_id: `in.(${parentIds.join(",")})`,
  });
  const counts = await response.json();
  if (
    !Array.isArray(counts)
    || counts.some((item) =>
      typeof item.parent_id !== "string"
      || !Number.isInteger(item.reply_count)
      || item.reply_count < 0
    )
  ) {
    throw new Error("O Supabase retornou quantidades de respostas inválidas.");
  }
  return counts;
}

async function fetchAllReplies(parentId) {
  const replies = [];
  let offset = 0;

  while (true) {
    const endpoint = apiEndpoint("comments_with_like_counts");
    const response = await restSelect(endpoint, {
      select: "id,name,message,avatar_path,parent_id,created_at,like_count",
      parent_id: `eq.${parentId}`,
      order: "like_count.desc,created_at.desc",
      limit: String(maxRestRows),
      offset: String(offset),
    });
    const batch = await response.json();
    if (!Array.isArray(batch)) {
      throw new Error("O Supabase retornou uma lista de respostas inválida.");
    }
    batch.forEach(validateComment);
    replies.push(...batch);

    if (batch.length < maxRestRows) {
      return replies;
    }
    offset += batch.length;
  }
}

function groupByParent(replies) {
  const grouped = new Map();
  for (const reply of replies) {
    const siblings = grouped.get(reply.parent_id) ?? [];
    siblings.push(reply);
    grouped.set(reply.parent_id, siblings);
  }
  return grouped;
}

async function loadComments(page = currentPage, { quiet = false } = {}) {
  const sequence = ++loadSequence;
  const requestedPage = Math.max(1, Math.floor(page));
  if (!quiet) {
    commentsStatus.textContent = "Carregando comentários...";
  }

  const { comments, total } = await fetchTopLevelComments(requestedPage);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (requestedPage > pageCount) {
    return loadComments(pageCount, { quiet: true });
  }

  const parentIds = comments.map((comment) => comment.id);
  const [topReplies, replyCounts] = await Promise.all([
    fetchTopReplies(parentIds),
    fetchReplyCounts(parentIds),
  ]);
  const expandedIdsOnPage = comments
    .filter((comment) => expandedReplyIds.has(comment.id))
    .map((comment) => comment.id);
  const expandedReplies = await Promise.all(
    expandedIdsOnPage.map(async (id) => [id, await fetchAllReplies(id)]),
  );

  if (sequence !== loadSequence) {
    return;
  }

  currentPage = requestedPage;
  currentComments = comments;
  totalTopLevelComments = total;
  topRepliesByParent = groupByParent(topReplies);
  replyCountsByParent = new Map(
    replyCounts.map(({ parent_id, reply_count }) => [parent_id, reply_count]),
  );
  expandedRepliesByParent = new Map(expandedReplies);
  renderComments();

  if (!quiet) {
    commentsStatus.textContent = total === 0
      ? "Ainda não há comentários."
      : `${total} comentário${total === 1 ? "" : "s"}, ordenados por curtidas.`;
  }
}

function createLikeControls(comment, isReply) {
  const actions = document.createElement("div");
  actions.className = "comment-actions";

  const liked = likedCommentIds.has(comment.id);
  const likeButton = document.createElement("button");
  likeButton.type = "button";
  likeButton.className = "comment-like-button";
  likeButton.textContent = liked ? "Curtido" : "Curtir";
  likeButton.setAttribute("aria-pressed", String(liked));
  likeButton.setAttribute(
    "aria-label",
    `${liked ? "Descurtir" : "Curtir"} ${isReply ? "resposta" : "comentário"}`,
  );
  likeButton.disabled = !clientId;
  if (clientIdentityError) {
    likeButton.title = "Ative o armazenamento local para usar curtidas.";
  }
  likeButton.addEventListener("click", async () => {
    likeButton.disabled = true;
    try {
      await toggleLike(comment);
    } catch (error) {
      console.error("Não foi possível atualizar a curtida.", error);
      commentsStatus.textContent = requiresSchemaUpdate(error)
        ? schemaUpdateMessage()
        : "Não foi possível atualizar a curtida. Tente novamente.";
    } finally {
      likeButton.disabled = !clientId;
    }
  });

  const count = document.createElement("span");
  count.className = "comment-like-count";
  count.textContent = `${comment.like_count} curtida${comment.like_count === 1 ? "" : "s"}`;
  actions.append(likeButton, count);

  if (!isReply) {
    const replyButton = document.createElement("button");
    replyButton.type = "button";
    replyButton.className = "comment-reply-button";
    replyButton.textContent = replyFormOpenFor === comment.id ? "Cancelar" : "Responder";
    replyButton.addEventListener("click", () => {
      replyFormOpenFor = replyFormOpenFor === comment.id ? undefined : comment.id;
      renderComments();
      if (replyFormOpenFor) {
        commentsList.querySelector(`#reply-message-${comment.id}`)?.focus();
      }
    });
    actions.append(replyButton);
  }

  return actions;
}

function createReplyForm(parentComment) {
  const replyForm = document.createElement("form");
  replyForm.className = "reply-form";

  const nameLabel = document.createElement("label");
  nameLabel.textContent = "Nome";
  const replyName = document.createElement("input");
  replyName.type = "text";
  replyName.maxLength = 50;
  replyName.required = true;
  replyName.value = nameInput.value.trim() || readCookie(nameCookie) || "";
  replyName.readOnly = Boolean(authSession);
  nameLabel.append(replyName);

  const messageLabel = document.createElement("label");
  messageLabel.textContent = "Resposta";
  const replyMessage = document.createElement("textarea");
  replyMessage.id = `reply-message-${parentComment.id}`;
  replyMessage.rows = 2;
  replyMessage.maxLength = 1000;
  replyMessage.required = true;
  messageLabel.append(replyMessage);

  const replySubmit = document.createElement("button");
  replySubmit.type = "submit";
  replySubmit.textContent = "Enviar resposta";
  const replyStatus = document.createElement("p");
  replyStatus.className = "reply-form-status";
  replyStatus.setAttribute("role", "status");
  replyStatus.setAttribute("aria-live", "polite");
  replyForm.append(nameLabel, messageLabel, replySubmit, replyStatus);

  replyForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = replyName.value.trim();
    const message = replyMessage.value.trim();
    if (!name || name.length > 50 || !message || message.length > 1000) {
      replyStatus.textContent = "Informe um nome e uma resposta de até 1000 caracteres.";
      return;
    }

    replySubmit.disabled = true;
    try {
      await publishComment({
        name,
        message,
        parentId: parentComment.id,
        avatarPath: rememberedAvatarPath || null,
      });
    } catch (error) {
      console.error("Não foi possível publicar a resposta.", error);
      replyStatus.textContent = requiresSchemaUpdate(error)
        ? schemaUpdateMessage()
        : "Não foi possível enviar a resposta. Tente novamente.";
      replySubmit.disabled = false;
      return;
    }

    const profileSaved = saveProfile(name, rememberedAvatarPath);
    replyFormOpenFor = undefined;
    expandedReplyIds.add(parentComment.id);
    commentsStatus.textContent = "Resposta publicada. Atualizando...";
    try {
      await loadComments(currentPage, { quiet: true });
      commentsStatus.textContent = profileSaved
        ? "Resposta publicada."
        : "Resposta publicada, mas não foi possível salvar o perfil neste navegador.";
    } catch (error) {
      console.error("A resposta foi salva, mas a lista não foi atualizada.", error);
      commentsStatus.textContent =
        "Resposta salva. Recarregue a página para atualizar as respostas.";
    }
  });

  return replyForm;
}

function createCommentElement(comment, isReply = false) {
  validateComment(comment);
  const article = document.createElement("article");
  article.className = isReply ? "comment-entry comment-reply" : "comment-entry";

  const authorContent = document.createElement("div");
  authorContent.className = "comment-entry-content";
  const heading = document.createElement("div");
  heading.className = "comment-entry-heading";

  const author = document.createElement("strong");
  author.textContent = comment.name;

  const date = new Date(comment.created_at);
  const timestamp = document.createElement("time");
  timestamp.dateTime = date.toISOString();
  timestamp.textContent = new Intl.DateTimeFormat(getSiteLanguage(), {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);

  const message = document.createElement("p");
  message.textContent = comment.message;
  heading.append(author, timestamp);
  if (!isReply && comment.pinned_at) {
    const pinnedLabel = document.createElement("span");
    pinnedLabel.className = "comment-pinned-label";
    pinnedLabel.textContent = t("commentPinned");
    heading.append(pinnedLabel);
  }
  authorContent.append(
    heading,
    message,
    createLikeControls(comment, isReply),
  );
  const moderationControls = createModerationControls(comment, isReply);
  if (moderationControls) {
    authorContent.append(moderationControls);
  }
  article.append(createCommentAvatar(comment), authorContent);

  if (!isReply) {
    const replyCount = replyCountsByParent.get(comment.id) ?? 0;
    if (replyCount > 0) {
      const isExpanded = expandedReplyIds.has(comment.id);
      const replies = isExpanded
        ? expandedRepliesByParent.get(comment.id) ?? []
        : topRepliesByParent.get(comment.id) ?? [];
      const replyList = document.createElement("div");
      replyList.className = "comment-replies";
      replyList.append(...replies.map((reply) => createCommentElement(reply, true)));

      if (replyCount > replyPreviewLimit) {
        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "comment-replies-toggle";
        toggle.textContent = isExpanded
          ? "Ocultar respostas"
          : `Ver mais ${replyCount - replyPreviewLimit} resposta${replyCount - replyPreviewLimit === 1 ? "" : "s"}`;
        toggle.addEventListener("click", async () => {
          if (isExpanded) {
            expandedReplyIds.delete(comment.id);
            expandedRepliesByParent.delete(comment.id);
            renderComments();
            return;
          }

          expandedReplyIds.add(comment.id);
          commentsStatus.textContent = "Carregando respostas...";
          try {
            await loadComments(currentPage, { quiet: true });
            commentsStatus.textContent = "Respostas carregadas.";
          } catch (error) {
            console.error("Não foi possível carregar todas as respostas.", error);
            commentsStatus.textContent = requiresSchemaUpdate(error)
              ? schemaUpdateMessage()
              : "Não foi possível carregar as respostas. Tente novamente.";
          }
        });
        replyList.append(toggle);
      }
      authorContent.append(replyList);
    }

    if (replyFormOpenFor === comment.id) {
      authorContent.append(createReplyForm(comment));
    }
  }

  return article;
}

function renderComments() {
  commentsList.replaceChildren(
    ...currentComments.map((comment) => createCommentElement(comment)),
  );

  const pageCount = Math.max(1, Math.ceil(totalTopLevelComments / pageSize));
  pagination.hidden = pageCount <= 1;
  previousPageButton.disabled = currentPage <= 1;
  nextPageButton.disabled = currentPage >= pageCount;
  pageStatus.textContent = `Página ${currentPage} de ${pageCount}`;
}

function githubUsername(user) {
  const metadata = user?.user_metadata;
  const name = metadata?.user_name
    ?? metadata?.preferred_username
    ?? metadata?.login;
  return typeof name === "string" && name.trim()
    ? name.trim()
    : "";
}

function updateAuthLabels() {
  githubLoginButton.textContent = t("githubLogin");
  githubLogoutButton.textContent = t("githubLogout");
  if (!authClient) {
    authStatus.textContent = t("githubLoginUnavailable");
  } else if (authSession) {
    const name = githubUsername(authSession.user) || "GitHub";
    authStatus.textContent = `${t("githubSignedIn", { name })} ${
      isCommentAdmin ? t("githubAdmin") : ""
    }`.trim();
  } else {
    authStatus.textContent = t("githubGuest");
  }
  renderComments();
}

async function updateAuthControls(session) {
  authSession = session;
  isCommentAdmin = false;
  githubLoginButton.hidden = Boolean(session) || !authClient;
  githubLoginButton.disabled = !authClient;
  githubLogoutButton.hidden = !session;
  nameInput.readOnly = Boolean(session);

  if (session) {
    const name = githubUsername(session.user);
    if (name) {
      nameInput.value = name;
    }
    try {
      const response = await requestSupabase(
        apiEndpoint("rpc/is_comment_admin"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        },
      );
      const result = await response.json();
      if (typeof result !== "boolean") {
        throw new Error("O Supabase retornou um estado administrativo inválido.");
      }
      isCommentAdmin = result;
    } catch (error) {
      console.error("Não foi possível verificar o acesso administrativo.", error);
      authStatus.textContent = t("githubAdminCheckError");
      renderComments();
      return;
    }
  }

  updateAuthLabels();
}

async function manageComment(comment, action) {
  if (!authSession || !isCommentAdmin) {
    throw new Error("A conta conectada não tem permissão para gerenciar comentários.");
  }

  const endpoint = apiEndpoint("comments");
  endpoint.searchParams.set("id", `eq.${comment.id}`);
  const isPinAction = action === "pin";
  const response = await requestSupabase(endpoint, {
    method: isPinAction ? "PATCH" : "DELETE",
    headers: {
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    ...(isPinAction
      ? {
        body: JSON.stringify({
          pinned_at: comment.pinned_at ? null : new Date().toISOString(),
        }),
      }
      : {}),
  });
  const updatedRows = await response.json();
  if (!Array.isArray(updatedRows) || updatedRows.length !== 1) {
    throw new Error("O comentário não foi alterado.");
  }

  await loadComments(currentPage, { quiet: true });
  commentsStatus.textContent = t(
    isPinAction ? "commentPinSuccess" : "commentDeleteSuccess",
  );
}

function createModerationControls(comment, isReply) {
  if (!isCommentAdmin) {
    return null;
  }

  const controls = document.createElement("div");
  controls.className = "comment-admin-controls";

  if (!isReply) {
    const pinButton = document.createElement("button");
    pinButton.type = "button";
    pinButton.textContent = t(comment.pinned_at ? "unpinComment" : "pinComment");
    pinButton.addEventListener("click", async () => {
      pinButton.disabled = true;
      try {
        await manageComment(comment, "pin");
      } catch (error) {
        console.error("Não foi possível fixar ou desafixar o comentário.", error);
        commentsStatus.textContent = t("commentPinError");
        pinButton.disabled = false;
      }
    });
    controls.append(pinButton);
  }

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.textContent = t("deleteComment");
  deleteButton.addEventListener("click", async () => {
    if (!window.confirm(t("confirmDeleteComment", { name: comment.name }))) {
      return;
    }
    deleteButton.disabled = true;
    try {
      await manageComment(comment, "delete");
    } catch (error) {
      console.error("Não foi possível excluir o comentário.", error);
      commentsStatus.textContent = t("commentDeleteError");
      deleteButton.disabled = false;
    }
  });
  controls.append(deleteButton);
  return controls;
}

function setLikedCommentIds(nextIds) {
  localStorage.setItem(likedIdsStorageKey, JSON.stringify([...nextIds]));
}

async function toggleLike(comment) {
  if (!clientId) {
    throw clientIdentityError ?? new Error("Curtidas indisponíveis neste navegador.");
  }

  const nextIds = new Set(likedCommentIds);
  const willLike = !nextIds.has(comment.id);
  if (willLike) {
    nextIds.add(comment.id);
  } else {
    nextIds.delete(comment.id);
  }

  setLikedCommentIds(nextIds);
  let result;
  try {
    const response = await requestSupabase(apiEndpoint("rpc/set_comment_like"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        p_comment_id: comment.id,
        p_client_id: clientId,
        p_liked: willLike,
      }),
    });
    result = await response.json();
    if (
      !result
      || !Number.isInteger(result.like_count)
      || result.like_count < 0
      || typeof result.liked !== "boolean"
    ) {
      throw new Error("O Supabase retornou um resultado de curtida inválido.");
    }
  } catch (error) {
    try {
      setLikedCommentIds(likedCommentIds);
    } catch (storageError) {
      console.error("Não foi possível restaurar o estado local das curtidas.", storageError);
    }
    throw error;
  }

  const updatedIds = new Set(likedCommentIds);
  if (result.liked) {
    updatedIds.add(comment.id);
  } else {
    updatedIds.delete(comment.id);
  }
  setLikedCommentIds(updatedIds);
  likedCommentIds = updatedIds;

  for (const replies of expandedRepliesByParent.values()) {
    const updatedReply = replies.find((reply) => reply.id === comment.id);
    if (updatedReply) {
      updatedReply.like_count = result.like_count;
      replies.sort(compareByLikesAndDate);
    }
  }

  commentsStatus.textContent = "Atualizando a ordem dos comentários...";
  try {
    await loadComments(currentPage, { quiet: true });
    commentsStatus.textContent = "Curtida atualizada.";
  } catch (error) {
    console.error("A curtida foi salva, mas a lista não foi atualizada.", error);
    commentsStatus.textContent =
      "Curtida salva. Recarregue a página para atualizar a ordem.";
  }
}

function compareByLikesAndDate(left, right) {
  return right.like_count - left.like_count
    || new Date(right.created_at) - new Date(left.created_at);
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

async function publishComment({ name, message, parentId, avatarPath, avatarFile }) {
  let uploadedAvatar = false;
  if (avatarFile) {
    avatarPath = await uploadAvatar(avatarFile);
    uploadedAvatar = true;
  }

  const commentRecord = {
    name,
    message,
    avatar_path: avatarPath ?? null,
    parent_id: parentId ?? null,
  };
  if (authSession) {
    commentRecord.author_user_id = authSession.user.id;
  }

  try {
    await requestSupabase(apiEndpoint("comments"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(commentRecord),
    });
  } catch (error) {
    if (uploadedAvatar) {
      throw new Error(
        `A foto foi enviada, mas o comentário não foi salvo e pode ter ficado sem uso. ${error.message}`,
        { cause: error },
      );
    }
    throw error;
  }

  return avatarPath ?? null;
}

function showLoadError(error) {
  console.error("Não foi possível carregar os comentários.", error);
  if (requiresSchemaUpdate(error)) {
    schemaUpdateRequired = true;
    submitButton.disabled = true;
    commentsStatus.textContent = schemaUpdateMessage();
    return;
  }
  submitButton.disabled = false;
  commentsStatus.textContent =
    "Não foi possível carregar os comentários. Tente recarregar a página.";
}

previousPageButton.addEventListener("click", () => {
  expandedReplyIds.clear();
  expandedRepliesByParent.clear();
  loadComments(currentPage - 1).catch(showLoadError);
});

nextPageButton.addEventListener("click", () => {
  expandedReplyIds.clear();
  expandedRepliesByParent.clear();
  loadComments(currentPage + 1).catch(showLoadError);
});

document.addEventListener("site-language-change", updateAuthLabels);

if (!supabase) {
  submitButton.disabled = true;
  githubLoginButton.disabled = true;
  commentsStatus.textContent = configurationError
    ? "Configuração inválida. Revise a URL, o bucket e a chave pública do Supabase."
    : "Comentários ainda não configurados. O administrador precisa conectar o Supabase.";
} else {
  submitButton.disabled = true;
  showRememberedAvatar();
  githubLoginButton.disabled = !authClient;
  if (!authClient) {
    updateAuthLabels();
  } else {
    githubLoginButton.addEventListener("click", async () => {
      githubLoginButton.disabled = true;
      authStatus.textContent = t("githubLoginRedirect");
      try {
        const { error } = await authClient.auth.signInWithOAuth({
          provider: "github",
          options: {
            redirectTo: `${window.location.origin}${window.location.pathname}`,
            scopes: "read:user",
          },
        });
        if (error) {
          throw error;
        }
      } catch (error) {
        console.error("Não foi possível iniciar o login com GitHub.", error);
        authStatus.textContent = t("githubLoginError");
        githubLoginButton.disabled = false;
      }
    });

    githubLogoutButton.addEventListener("click", async () => {
      githubLogoutButton.disabled = true;
      try {
        const { error } = await authClient.auth.signOut();
        if (error) {
          throw error;
        }
      } catch (error) {
        console.error("Não foi possível sair da conta GitHub.", error);
        authStatus.textContent = t("githubLogoutError");
        githubLogoutButton.disabled = false;
      }
    });

    try {
      await updateAuthControls(authSession);
    } catch (error) {
      console.error("Não foi possível atualizar o estado do login.", error);
      authStatus.textContent = t("githubAdminCheckError");
    }

    authClient.auth.onAuthStateChange((_event, session) => {
      authSession = session;
      queueMicrotask(async () => {
        try {
          await updateAuthControls(session);
          await loadComments(currentPage, { quiet: true });
        } catch (error) {
          console.error("Não foi possível atualizar a sessão GitHub.", error);
          authStatus.textContent = t("githubAdminCheckError");
        }
      });
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (!name || name.length > 50 || !message || message.length > 1000) {
      commentsStatus.textContent =
        "Informe um nome (até 50 caracteres) e uma mensagem (até 1000 caracteres).";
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
    try {
      commentsStatus.textContent = selectedAvatar
        ? "Enviando foto de perfil..."
        : "Enviando comentário...";
      avatarPath = await publishComment({
        name,
        message,
        parentId: null,
        avatarPath,
        avatarFile: selectedAvatar,
      });
    } catch (error) {
      console.error("Não foi possível publicar o comentário.", error);
      if (requiresSchemaUpdate(error)) {
        schemaUpdateRequired = true;
        commentsStatus.textContent = schemaUpdateMessage();
      } else {
        commentsStatus.textContent =
          "Não foi possível enviar o comentário. Tente novamente mais tarde.";
      }
      submitButton.disabled = schemaUpdateRequired;
      return;
    }

    form.reset();
    nameInput.value = name;
    rememberedAvatarPath = avatarPath ?? "";
    const profileSaved = saveProfile(name, rememberedAvatarPath);
    showRememberedAvatar();
    currentPage = 1;
    replyFormOpenFor = undefined;
    commentsStatus.textContent = "Comentário publicado. Atualizando a lista...";
    try {
      await loadComments(currentPage, { quiet: true });
      commentsStatus.textContent = profileSaved
        ? "Comentário publicado."
        : "Comentário publicado, mas não foi possível salvar o perfil neste navegador.";
    } catch (error) {
      console.error("O comentário foi salvo, mas a lista não foi atualizada.", error);
      commentsStatus.textContent =
        "Comentário salvo. Recarregue a página para atualizar a lista.";
    } finally {
      submitButton.disabled = schemaUpdateRequired;
    }
  });

  loadComments(1)
    .then(() => {
      submitButton.disabled = schemaUpdateRequired;
    })
    .catch(showLoadError);
}
