import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "./auth";
import { getUserById, type UserRecord } from "./models";

export async function getCurrentUser(): Promise<UserRecord | null> {
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!userId) {
    return null;
  }

  try {
    return await getUserById(userId);
  } catch (error) {
    console.error("Не удалось загрузить пользователя сессии:", error);
    return null;
  }
}
