const SKILL_REQUESTS_KEY = "skillRequests";

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function readSkillRequests() {
  try {
    const requests = JSON.parse(
      localStorage.getItem(SKILL_REQUESTS_KEY) || "[]"
    );

    if (!Array.isArray(requests)) {
      throw new TypeError("Saved skill requests must be an array.");
    }

    return requests.filter(isRecord);
  } catch (error) {
    console.error("Unable to load skill requests:", error);
    return [];
  }
}

export function readCurrentUser() {
  try {
    const user = JSON.parse(localStorage.getItem("currentUser") || "null");
    return isRecord(user) ? user : null;
  } catch (error) {
    console.error("Unable to load the current user:", error);
    return null;
  }
}

export function matchesRequestAccount(account, user) {
  if (!isRecord(account) || !isRecord(user)) return false;

  if (account.id != null && user.id != null && account.id === user.id) {
    return true;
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

    const email =
      typeof person.email === "string" ? person.email.trim().toLowerCase() : "";
    const key = email
      ? `email:${email}`
      : person.id != null
        ? `id:${person.id}`
        : `name:${person.name || "SkillSwap Member"}`;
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

export function saveSkillRequest({ sender, recipient, skill }) {
  const storedRequests = JSON.parse(
    localStorage.getItem(SKILL_REQUESTS_KEY) || "[]"
  );

  if (!Array.isArray(storedRequests)) {
    throw new TypeError("Saved skill requests must be an array.");
  }

  const existingRequest = findSkillRequest(
    storedRequests.filter(isRecord),
    sender,
    recipient,
    skill
  );

  if (
    existingRequest &&
    (existingRequest.status === "Pending" ||
      existingRequest.status === "Accepted")
  ) {
    return existingRequest;
  }

  const request = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    from: {
      id: sender.id ?? null,
      email: sender.email,
      name: sender.name || sender.email,
    },
    to: {
      id: recipient.id ?? null,
      email: recipient.email,
      name: recipient.name,
    },
    skill,
    message: `${sender.name || sender.email} sent you a request for ${skill}.`,
    status: "Pending",
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(
    SKILL_REQUESTS_KEY,
    JSON.stringify([...storedRequests, request])
  );

  return request;
}

export function updateSkillRequestStatus(requestId, status) {
  const requests = JSON.parse(
    localStorage.getItem(SKILL_REQUESTS_KEY) || "[]"
  );

  if (!Array.isArray(requests)) {
    throw new TypeError("Saved skill requests must be an array.");
  }

  const updatedRequests = requests.map((request) =>
    isRecord(request) && request.id === requestId
      ? { ...request, status }
      : request
  );

  localStorage.setItem(SKILL_REQUESTS_KEY, JSON.stringify(updatedRequests));
  return updatedRequests.filter(isRecord);
}

export function deleteSkillRequest(requestId) {
  const requests = JSON.parse(
    localStorage.getItem(SKILL_REQUESTS_KEY) || "[]"
  );

  if (!Array.isArray(requests)) {
    throw new TypeError("Saved skill requests must be an array.");
  }

  const updatedRequests = requests.filter(
    (request) => !isRecord(request) || request.id !== requestId
  );

  localStorage.setItem(SKILL_REQUESTS_KEY, JSON.stringify(updatedRequests));
  return updatedRequests.filter(isRecord);
}
