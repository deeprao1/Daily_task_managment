import React from "react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { can } from "../../utils/permissions";

export function PermissionGuard({ action, resource = null, fallback = null, children }) {
  const { effectiveUser } = useWorkspace();
  if (!can(effectiveUser, action, resource)) {
    return fallback;
  }
  return <>{children}</>;
}
