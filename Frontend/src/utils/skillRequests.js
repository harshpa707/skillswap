function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function matchesRequestAccount(account, user) {
  if (!isRecord(account) || !isRecord(user)) return false;

  if (account.id != null && user.id != null && String(account.id) === String(user.id)) {
    const accountRole =
      typeof account.role === "string" ? account.role.toLowerCase() : "";
    const userRole =
      typeof user.role === "string" ? user.role.toLowerCase() : "";
    return !accountRole || !userRole || accountRole === userRole;
  }

  const accountEmail =
    typeof account.email === "string" ? account.email.trim().toLowerCase() : "";
  const userEmail =
    typeof user.email === "string" ? user.email.trim().toLowerCase() : "";

  return Boolean(accountEmail && userEmail && accountEmail === userEmail);
}

export function getAcceptedConnections(requests, user) {
  const connections = new Map();

  requests.forEach((request) => {
    if (request.status !== "Accepted") return;

    const isSender = matchesRequestAccount(request.from, user);
    const isRecipient = matchesRequestAccount(request.to, user);
    if (!isSender && !isRecipient) return;

    const person = isSender ? request.to : request.from;
    if (!person) return;

    const key = `${person.role || ""}:${person.id || person.email || person.name}`;
    const connection = connections.get(key) || { ...person, skills: [] };

    if (
      typeof request.skill === "string" &&
      request.skill.trim() &&
      !connection.skills.includes(request.skill)
    ) {
      connection.skills.push(request.skill);
    }

    connections.set(key, connection);
  });

  return Array.from(connections.values());
}

export function hasAcceptedRequest(requests, sender, recipient) {
  return requests.some(
    (request) =>
      request.status === "Accepted" &&
      matchesRequestAccount(request.from, sender) &&
      matchesRequestAccount(request.to, recipient)
  );
}

export function getPendingReceivedRequests(requests, user) {
  return requests.filter(
    (request) =>
      request.status === "Pending" &&
      matchesRequestAccount(request.to, user)
  );
}

export function getPendingRequestsForUser(requests, user) {
  return requests.filter(
    (request) =>
      request.status === "Pending" &&
      (matchesRequestAccount(request.from, user) ||
        matchesRequestAccount(request.to, user))
  );
}

export function findSkillRequest(requests, sender, recipient, skill) {
  return requests
    .filter(
      (request) =>
        matchesRequestAccount(request.from, sender) &&
        matchesRequestAccount(request.to, recipient) &&
        typeof request.skill === "string" &&
        request.skill.trim().toLowerCase() === skill.trim().toLowerCase()
    )
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime()
    )[0];
}
