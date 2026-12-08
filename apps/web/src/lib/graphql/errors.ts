const domainMessages: Record<string, string> = {
  BAD_USER_INPUT: "Revise os dados informados.",
  NOT_FOUND: "O registro solicitado não foi encontrado.",
  CONFLICT: "Este e-mail já foi cadastrado nesta empresa.",
  UNPROCESSABLE_ENTITY: "A alteração não respeita as regras da aplicação.",
  INTERNAL_SERVER_ERROR:
    "Não foi possível concluir a operação. Tente novamente.",
};

const messageTranslations: Record<string, string> = {
  "An employee cannot be their own manager":
    "Um colaborador não pode ser gestor de si mesmo.",
  "Employee and manager must belong to the same company":
    "O colaborador e o gestor precisam pertencer à mesma empresa.",
  "A deactivated employee cannot take part in the hierarchy":
    "Um colaborador desativado não pode participar da hierarquia.",
  "A deactivated manager cannot take part in the hierarchy":
    "Não é possível escolher um gestor desativado.",
  "A manager cannot report, directly or indirectly, to their own report":
    "O gestor escolhido já está abaixo deste colaborador na hierarquia.",
};

export function firstGraphQLError(error: unknown): string {
  if (typeof error === "object" && error !== null && "errors" in error) {
    const errors = error.errors;
    if (Array.isArray(errors)) {
      const first = errors[0];
      if (
        typeof first === "object" &&
        first !== null &&
        "message" in first &&
        typeof first.message === "string"
      ) {
        const translatedMessage = messageTranslations[first.message];
        if (translatedMessage) return translatedMessage;
      }

      if (
        typeof first === "object" &&
        first !== null &&
        "extensions" in first &&
        typeof first.extensions === "object" &&
        first.extensions !== null &&
        "code" in first.extensions &&
        typeof first.extensions.code === "string"
      ) {
        const translated = domainMessages[first.extensions.code];
        if (translated) return translated;
      }

      if (
        typeof first === "object" &&
        first !== null &&
        "message" in first &&
        typeof first.message === "string"
      ) {
        return first.message;
      }
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Não foi possível concluir a operação.";
}
