// Sessão "fake" do MVP: guardamos apenas o ID do usuário logado no localStorage.
// Não há senha — login é selecionando um usuário pré-cadastrado.

const KEY = "ouvidoria.session.userId";

export function setSessionUserId(userId: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, userId);
}

export function getSessionUserId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(KEY);
}

export function clearSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
}
