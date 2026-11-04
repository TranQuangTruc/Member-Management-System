
export type PermissionItem = {
  id: string;
  title: string;
};

export type PermissionGroup = {
  id: number;
  name: string;
  permissions: PermissionItem[];
  selectedPermissions: PermissionItem[];
};

export type Role = {
  id: number;
  code: string;
  name: string;
  permissionGroups: PermissionGroup[];
};
