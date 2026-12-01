import { IUser } from "@/interfaces/interfaces";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput {
  name: string;
  email: string;
  phoneNo: string;
  password: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface SessionUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  isActive: boolean;
  mustChangePassword?: boolean;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  loggedInUser?: SessionUser;
  user?: SessionUser;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
  temporaryPassword?: string;
}

interface UsersResponse {
  success: boolean;
  message: string;
  users: IUser[];
}

export const userApi = createApi({
  reducerPath: "User",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api"
  }),
  tagTypes: ["user"],
  endpoints: (builder) => ({
    registerUser: builder.mutation<AuthResponse, SignupInput>({
      query: (newUser) => ({
        url: "/complaints/auth/sign-up",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser)
      }),
      invalidatesTags: ["user"]
    }),

    loginUser: builder.mutation<AuthResponse, LoginInput>({
      query: (credentials) => ({
        url: "/complaints/auth/sign-in",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials)
      }),
      invalidatesTags: ["user"]
    }),

    changePassword: builder.mutation<AuthResponse, ChangePasswordInput>({
      query: (passwords) => ({
        url: "/complaints/auth/change-password",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(passwords)
      })
    }),

    resetUserPassword: builder.mutation<ResetPasswordResponse, { userId: string }>({
      query: ({ userId }) => ({
        url: `/complaints/auth/reset-password/${userId}`,
        method: "POST"
      }),
      invalidatesTags: ["user"]
    }),

    getAllUser: builder.query<UsersResponse, void>({
      query: () => ({
        url: "/complaints/auth/get-all-users",
        method: "GET"
      }),
      providesTags: ["user"]
    }),

    signOut: builder.mutation<{ success: boolean; message: string }, void>({
      query: () => ({
        url: "/complaints/auth/sign-out",
        method: "POST"
      })
    }),

    updateUser: builder.mutation<
      { success: boolean; message: string },
      { userId: string; isActive: boolean }
    >({
      query: ({ userId, isActive }) => ({
        url: `/complaints/auth/update-user/${userId}`,
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive })
      }),
      invalidatesTags: ["user"]
    })
  })
});

export const {
  useRegisterUserMutation,
  useLoginUserMutation,
  useChangePasswordMutation,
  useResetUserPasswordMutation,
  useGetAllUserQuery,
  useSignOutMutation,
  useUpdateUserMutation
} = userApi;
