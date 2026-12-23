import { supabaseCommentsConfig } from "./comments-config.js";

const form = document.querySelector("#comment-form");
const nameInput = document.querySelector("#comment-name");
const messageInput = document.querySelector("#comment-message");
const honeypotInput = form.elements.namedItem("website");
const submitButton = document.querySelector("#comment-submit");
const commentsStatus = document.querySelector("#comments-status");
const commentsList = document.querySelector("#comments-list");

function createCommentsEndpoint() {
  const projectUrl = supabaseCommentsConfig.url.trim();
  const anonKey = supabaseCommentsConfig.anonKey.trim();
  if (!projectUrl || !anonKey) {
    return undefined;
  }

  const parsedUrl = new URL(projectUrl);
  if (parsedUrl.protocol !== "https:" && parsedUrl.hostname !== "localhost") {
    throw new Error("A URL do Supabase deve usar HTTPS.");
  }

  return new URL("/rest/v1/comments", parsedUrl);
}

let commentsEndpoint;
let configurationError;
try {
  commentsEndpoint = createCommentsEndpoint();
} catch (error) {
  console.error("Configuração inválida do Supabase para comentários.", error);
  configurationError = error;
}

if (!commentsEndpoint) {
  submitButton.disabled = true;
  commentsStatus.textContent = configurationError
    ? "Configuração inválida. Revise a URL e a chave pública do Supabase."
    : "Comentários ainda não configurados. O administrador precisa conectar o Supabase.";
} else {
  async function requestComments(path, options = {}) {
    const response = await fetch(path, {
      ...options,
      headers: {
        apikey: supabaseCommentsConfig.anonKey.trim(),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const details = await response.text();
      throw new Error(
        `Supabase respondeu HTTP ${response.status}${details ? `: ${details}` : ""}`,
      );
    }

    return response;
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
    article.append(heading, message);
    return article;
  }

  async function loadComments() {
    const endpoint = new URL(commentsEndpoint);
    endpoint.search = new URLSearchParams({
      select: "name,message,created_at",
      order: "created_at.desc",
      limit: "50",
    }).toString();

    commentsStatus.textContent = "Carregando comentários...";
    const response = await requestComments(endpoint);
    const comments = await response.json();
    if (!Array.isArray(comments)) {
      throw new Error("O Supabase retornou uma lista de comentários inválida.");
    }

    commentsList.replaceChildren(...comments.map(createCommentElement));
    commentsStatus.textContent = comments.length === 0
      ? "Ainda não há comentários."
      : `${comments.length} comentário${comments.length === 1 ? "" : "s"}.`;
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
    if (honeypotInput.value.trim()) {
      commentsStatus.textContent = "Comentário não enviado.";
      return;
    }

    submitButton.disabled = true;
    commentsStatus.textContent = "Enviando comentário...";
    try {
      await requestComments(commentsEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({ name, message }),
      });
    } catch (error) {
      console.error("Não foi possível enviar o comentário.", error);
      commentsStatus.textContent =
        "Não foi possível enviar o comentário. Tente novamente mais tarde.";
      submitButton.disabled = false;
      return;
    }

    form.reset();
    commentsStatus.textContent = "Comentário enviado. Atualizando a lista...";
    try {
      await loadComments();
      commentsStatus.textContent = "Comentário publicado.";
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
