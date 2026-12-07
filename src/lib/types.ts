export type SessionUser = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  designation?: string;
  department?: string;
  role: string;
  isActive: boolean;
  mustChangePassword?: boolean;
};

export type TeamMember = {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  designation?: string;
  department?: string;
  role: string;
  isActive?: boolean;
};

export type ActionSuccess<T> = {
  success: true;
  message: string;
  data: T;
};

export type ActionFailure = {
  success: false;
  message: string;
};

export type ActionResult<T = undefined> = ActionSuccess<T> | ActionFailure;
