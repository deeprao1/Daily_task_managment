export const ROLES = ["Super Admin", "Manager", "Team Member", "Client / Viewer"];

export function normalizeRole(role) {
  if (!role) return "Team Member";
  const r = String(role).trim();
  if (ROLES.includes(r)) return r;
  if (r.toLowerCase().includes("super") || r.toLowerCase().includes("admin")) return "Super Admin";
  if (r.toLowerCase().includes("manager") || r.toLowerCase().includes("lead")) return "Manager";
  if (r.toLowerCase().includes("client") || r.toLowerCase().includes("viewer")) {
    return "Client / Viewer";
  }
  return "Team Member";
}

export function getUserRole(user) {
  if (!user) return "Client / Viewer";
  return normalizeRole(user.accessRole || (user.isAdmin ? "Super Admin" : "Team Member"));
}

export function getUserIdentifiers(user) {
  if (!user) return [];
  return Array.from(new Set([user.id, user.memberId, user.uid].filter(Boolean)));
}

export function isSameUser(user, candidateId) {
  if (!user || !candidateId) return false;
  return getUserIdentifiers(user).includes(candidateId);
}

export function isAssignedToProject(user, project) {
  if (!user || !project) return false;
  const members = Array.isArray(project.assignedMemberIds) ? project.assignedMemberIds : [];
  const ids = getUserIdentifiers(user);
  if (ids.some((id) => members.includes(id))) return true;
  if (user.clientSpaceId && user.clientSpaceId === project.id) return true;
  return false;
}

export function getVisibleProjects(user, allProjects = []) {
  if (!user) return [];
  const role = getUserRole(user);

  if (role === "Super Admin") {
    return allProjects;
  }

  if (role === "Manager") {
    return allProjects.filter(
      (p) => !p.restrictManagers || isAssignedToProject(user, p)
    );
  }

  if (role === "Team Member") {
    return allProjects.filter((p) => isAssignedToProject(user, p));
  }

  // Client / Viewer: Only own client space
  const clientSpaces = allProjects.filter((p) => isAssignedToProject(user, p));
  return clientSpaces.slice(0, 1);
}

export function can(user, action, resource = null) {
  if (!user) return false;
  const role = getUserRole(user);

  switch (action) {
    /* -------------------- Projects / Spaces -------------------- */
    case "project:view": {
      if (!resource) return true;
      if (role === "Super Admin") return true;
      if (role === "Manager") return !resource.restrictManagers || isAssignedToProject(user, resource);
      return isAssignedToProject(user, resource);
    }
    case "project:create":
      return role === "Super Admin" || role === "Manager";
    case "project:edit": {
      if (role === "Super Admin") return true;
      if (role === "Manager") {
        return !resource || !resource.restrictManagers || isAssignedToProject(user, resource);
      }
      return false;
    }
    case "project:delete":
      return role === "Super Admin";
    case "project:assign_members":
      return role === "Super Admin" || role === "Manager";

    /* -------------------- Master Dashboard --------------------- */
    case "dashboard:view":
      return role !== "Client / Viewer";
    case "dashboard:export":
      return role === "Super Admin" || role === "Manager";
    case "dashboard:reset":
      return role === "Super Admin";

    /* -------------------- Tasks & Board ------------------------ */
    case "task:create": {
      if (role === "Client / Viewer") return false;
      if (role === "Super Admin") return true;
      if (!resource) return true;
      return can(user, "project:view", resource);
    }
    case "task:create:form":
      return true; // All roles including Client / Viewer via Forms tab
    case "task:edit": {
      if (role === "Super Admin" || role === "Manager") return true;
      if (role === "Team Member") {
        if (!resource) return true;
        return isSameUser(user, resource.assigneeId) || isSameUser(user, resource.reporterId);
      }
      return false;
    }
    case "board:drag": {
      if (role === "Super Admin" || role === "Manager") return true;
      if (role === "Team Member") {
        if (!resource) return true;
        return isSameUser(user, resource.assigneeId) || isSameUser(user, resource.reporterId);
      }
      return false;
    }
    case "task:delete":
      return role === "Super Admin" || role === "Manager";
    case "column:manage":
      return role === "Super Admin";

    /* -------------------- Comments & Attachments --------------- */
    case "comment:add":
      return true;
    case "comment:edit": {
      if (role === "Super Admin") return true;
      if (role === "Manager" || role === "Team Member") {
        return !resource || isSameUser(user, resource.authorId);
      }
      return false;
    }
    case "comment:delete":
      return role === "Super Admin" || role === "Manager";
    case "attachment:manage":
      if (role === "Client / Viewer") return false;
      if (role === "Team Member" && resource) {
        return isSameUser(user, resource.assigneeId) || isSameUser(user, resource.reporterId);
      }
      return true;

    /* -------------------- Project Docs (Wiki) ------------------ */
    case "doc:create":
    case "doc:delete":
      return role === "Super Admin" || role === "Manager";
    case "doc:edit":
      return role === "Super Admin" || role === "Manager" || role === "Team Member";

    /* -------------------- Teams & Settings --------------------- */
    case "teams:view":
      return role !== "Client / Viewer";
    case "teams:manage":
      return role === "Super Admin";
    case "settings:view":
    case "settings:manage":
      return role === "Super Admin";

    default:
      return false;
  }
}
