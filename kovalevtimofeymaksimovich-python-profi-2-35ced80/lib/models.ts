import { docClient } from "./db";
import {
  GetCommand,
  PutCommand,
  DeleteCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { TableName, IndexName } from "./schema";

export interface Service {
  id: string;
  name: string;
  description?: string;
  status: "active" | "inactive" | "deploying";
  url?: string;
  createdAt: string;
  updatedAt: string;
}

export async function getServiceById(id: string): Promise<Service | null> {
  const result = await docClient.send(
    new GetCommand({
      TableName: TableName.SERVICES,
      Key: { id },
    })
  );
  return (result.Item as Service) ?? null;
}

export async function getServicesByStatus(status: string): Promise<Service[]> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: TableName.SERVICES,
      IndexName: IndexName.SERVICES_STATUS,
      KeyConditionExpression: "#status = :status",
      ExpressionAttributeNames: {
        "#status": "status",
      },
      ExpressionAttributeValues: {
        ":status": status,
      },
    })
  );
  return (result.Items as Service[]) ?? [];
}

export async function getAllServices(): Promise<Service[]> {
  const result = await docClient.send(
    new ScanCommand({
      TableName: TableName.SERVICES,
    })
  );
  return (result.Items as Service[]) ?? [];
}

export async function createService(
  data: Omit<Service, "createdAt" | "updatedAt">
): Promise<Service> {
  const now = new Date().toISOString();
  const service: Service = {
    ...data,
    createdAt: now,
    updatedAt: now,
  };

  await docClient.send(
    new PutCommand({
      TableName: TableName.SERVICES,
      Item: service,
    })
  );

  return service;
}

export async function updateService(
  id: string,
  data: Partial<Pick<Service, "name" | "description" | "status" | "url">>
): Promise<Service> {
  const updateExpr = [];
  const exprValues: Record<string, unknown> = {};
  const exprNames: Record<string, string> = {};

  if (data.name !== undefined) {
    updateExpr.push("#name = :name");
    exprValues[":name"] = data.name;
    exprNames["#name"] = "name";
  }

  if (data.description !== undefined) {
    updateExpr.push("#description = :description");
    exprValues[":description"] = data.description;
    exprNames["#description"] = "description";
  }

  if (data.status !== undefined) {
    updateExpr.push("#status = :status");
    exprValues[":status"] = data.status;
    exprNames["#status"] = "status";
  }

  if (data.url !== undefined) {
    updateExpr.push("#url = :url");
    exprValues[":url"] = data.url;
    exprNames["#url"] = "url";
  }

  updateExpr.push("updatedAt = :updatedAt");
  exprValues[":updatedAt"] = new Date().toISOString();

  const result = await docClient.send(
    new UpdateCommand({
      TableName: TableName.SERVICES,
      Key: { id },
      UpdateExpression: `set ${updateExpr.join(", ")}`,
      ExpressionAttributeValues: exprValues,
      ExpressionAttributeNames:
        Object.keys(exprNames).length > 0 ? exprNames : undefined,
      ReturnValues: "ALL_NEW",
    })
  );

  return result.Attributes as Service;
}

export async function deleteService(id: string): Promise<void> {
  await docClient.send(
    new DeleteCommand({
      TableName: TableName.SERVICES,
      Key: { id },
    })
  );
}

export type PaymentStatus = "pending" | "confirmed" | "rejected";

export type PaymentKind = "course" | "freeze";

export interface PaymentRecord {
  id: string;
  status: PaymentStatus;
  kind?: PaymentKind;
  userId?: string;
  amount: number;
  senderName?: string;
  recipient?: string;
  transactionRef?: string;
  transactionNumber?: string;
  paidAt?: string;
  rejectionReason?: string;
  attempts: number;
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
}

export async function getPaymentSession(
  id: string
): Promise<PaymentRecord | null> {
  const result = await docClient.send(
    new GetCommand({
      TableName: TableName.PAYMENTS,
      Key: { id },
    })
  );
  return (result.Item as PaymentRecord) ?? null;
}

export async function savePaymentSession(
  record: PaymentRecord
): Promise<PaymentRecord> {
  await docClient.send(
    new PutCommand({
      TableName: TableName.PAYMENTS,
      Item: record,
    })
  );
  return record;
}

export async function markPaymentConfirmed(
  id: string,
  data: {
    transactionRef?: string;
    transactionNumber: string;
    paidAt: string;
    confirmedAt: string;
  }
): Promise<PaymentRecord | null> {
  try {
    const result = await docClient.send(
      new UpdateCommand({
        TableName: TableName.PAYMENTS,
        Key: { id },
        UpdateExpression:
          "set #status = :confirmed, transactionRef = :transactionRef, transactionNumber = :transactionNumber, paidAt = if_not_exists(paidAt, :paidAt), confirmedAt = :confirmedAt, updatedAt = :confirmedAt, rejectionReason = :noReason",
        ConditionExpression: "attribute_exists(id) AND #status <> :confirmed",
        ExpressionAttributeNames: {
          "#status": "status",
        },
        ExpressionAttributeValues: {
          ":confirmed": "confirmed",
          ":transactionRef": data.transactionRef ?? null,
          ":transactionNumber": data.transactionNumber,
          ":paidAt": data.paidAt,
          ":confirmedAt": data.confirmedAt,
          ":noReason": null,
        },
        ReturnValues: "ALL_NEW",
      })
    );

    return (result.Attributes as PaymentRecord) ?? null;
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "ConditionalCheckFailedException"
    ) {
      return null;
    }
    throw error;
  }
}

export async function isTransactionRefTaken(
  transactionRef: string,
  excludeId: string
): Promise<boolean> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: TableName.PAYMENTS,
      IndexName: IndexName.PAYMENTS_TRANSACTION_REF,
      KeyConditionExpression: "#transactionRef = :transactionRef",
      ExpressionAttributeNames: {
        "#transactionRef": "transactionRef",
      },
      ExpressionAttributeValues: {
        ":transactionRef": transactionRef,
      },
    })
  );

  return (result.Items ?? []).some(
    (item) => (item as PaymentRecord).id !== excludeId
  );
}

export async function getAllPayments(): Promise<PaymentRecord[]> {
  const result = await docClient.send(
    new ScanCommand({
      TableName: TableName.PAYMENTS,
    })
  );
  return (result.Items as PaymentRecord[]) ?? [];
}

export async function getPendingFreezePayment(
  userId: string
): Promise<PaymentRecord | null> {
  const payments = await getAllPayments();
  return (
    payments.find(
      (payment) =>
        payment.kind === "freeze" &&
        payment.userId === userId &&
        payment.status === "pending"
    ) ?? null
  );
}

export interface SellerPaymentStudent {
  id: string;
  account: string;
  fullName: string;
}

export interface SellerPaymentEntry {
  id: string;
  transactionNumber: string;
  transactionRef?: string;
  amount: number;
  recipient?: string;
  senderName?: string;
  paidAt?: string;
  status: PaymentStatus;
  kind?: PaymentKind;
  createdAt: string;
  confirmedAt?: string;
  student: SellerPaymentStudent | null;
}

export function buildSellerPaymentEntries(
  payments: PaymentRecord[],
  users: UserRecord[]
): SellerPaymentEntry[] {
  const usersByPayment = new Map<string, UserRecord>();
  const usersById = new Map<string, UserRecord>();

  for (const user of users) {
    usersById.set(user.id, user);
    if (user.paymentId) {
      usersByPayment.set(user.paymentId, user);
    }
  }

  return payments
    .map((payment) => {
      const student =
        usersByPayment.get(payment.id) ??
        (payment.userId ? usersById.get(payment.userId) : undefined);

      return {
        id: payment.id,
        transactionNumber:
          payment.transactionNumber ?? payment.transactionRef ?? payment.id,
        transactionRef: payment.transactionRef,
        amount: payment.amount,
        recipient: payment.recipient,
        senderName: payment.senderName,
        paidAt: payment.paidAt,
        status: payment.status,
        kind: payment.kind,
        createdAt: payment.createdAt,
        confirmedAt: payment.confirmedAt,
        student: student
          ? {
              id: student.id,
              account: student.account,
              fullName: getUserFullName(student),
            }
          : null,
      } satisfies SellerPaymentEntry;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export interface TaskStageProgressRecord {
  read: boolean;
  quiz: boolean;
  code: boolean;
}

export type TaskProgressRecord = Record<string, TaskStageProgressRecord>;

export interface FreezePurchase {
  id: string;
  amount: number;
  senderName?: string;
  recipient?: string;
  transactionRef: string;
  paidAt: string;
  createdAt: string;
}

export interface UserRecord {
  id: string;
  account: string;
  lastName: string;
  firstName: string;
  patronymic: string;
  birthDate: string;
  email: string;
  passwordHash: string;
  paymentId?: string;
  completedTaskIds: string[];
  taskProgress?: TaskProgressRecord;
  activityDates?: string[];
  freezeBalance?: number;
  freezePurchases?: FreezePurchase[];
  frozenDates?: string[];
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface PublicUser {
  id: string;
  account: string;
  lastName: string;
  firstName: string;
  patronymic: string;
  birthDate: string;
  email: string;
  completedTaskIds: string[];
  taskProgress?: TaskProgressRecord;
  activityDates?: string[];
  freezeBalance: number;
  freezePurchases: FreezePurchase[];
  frozenDates: string[];
  createdAt: string;
  lastLoginAt?: string;
}

export function getUserFullName(
  user: Pick<UserRecord, "lastName" | "firstName" | "patronymic">
): string {
  return [user.lastName, user.firstName, user.patronymic]
    .filter(Boolean)
    .join(" ");
}

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    account: user.account,
    lastName: user.lastName,
    firstName: user.firstName,
    patronymic: user.patronymic,
    birthDate: user.birthDate,
    email: user.email,
    completedTaskIds: user.completedTaskIds ?? [],
    taskProgress: user.taskProgress,
    activityDates: user.activityDates ?? [],
    freezeBalance: user.freezeBalance ?? 0,
    freezePurchases: user.freezePurchases ?? [],
    frozenDates: user.frozenDates ?? [],
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

export async function getUserById(id: string): Promise<UserRecord | null> {
  const result = await docClient.send(
    new GetCommand({
      TableName: TableName.USERS,
      Key: { id },
    })
  );
  return (result.Item as UserRecord) ?? null;
}

export async function getAllUsers(): Promise<UserRecord[]> {
  const result = await docClient.send(
    new ScanCommand({
      TableName: TableName.USERS,
    })
  );
  return (result.Items as UserRecord[]) ?? [];
}

export async function getUserByEmail(
  email: string
): Promise<UserRecord | null> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: TableName.USERS,
      IndexName: IndexName.USERS_EMAIL,
      KeyConditionExpression: "#email = :email",
      ExpressionAttributeNames: {
        "#email": "email",
      },
      ExpressionAttributeValues: {
        ":email": email,
      },
      Limit: 1,
    })
  );
  return ((result.Items ?? [])[0] as UserRecord) ?? null;
}

export async function getUserByAccount(
  account: string
): Promise<UserRecord | null> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: TableName.USERS,
      IndexName: IndexName.USERS_ACCOUNT,
      KeyConditionExpression: "#account = :account",
      ExpressionAttributeNames: {
        "#account": "account",
      },
      ExpressionAttributeValues: {
        ":account": account,
      },
      Limit: 1,
    })
  );
  return ((result.Items ?? [])[0] as UserRecord) ?? null;
}

export async function createUser(data: {
  account: string;
  lastName: string;
  firstName: string;
  patronymic: string;
  birthDate: string;
  email: string;
  passwordHash: string;
  paymentId?: string;
}): Promise<UserRecord> {
  const now = new Date().toISOString();
  const user: UserRecord = {
    id: crypto.randomUUID(),
    account: data.account,
    lastName: data.lastName,
    firstName: data.firstName,
    patronymic: data.patronymic,
    birthDate: data.birthDate,
    email: data.email,
    passwordHash: data.passwordHash,
    paymentId: data.paymentId,
    completedTaskIds: [],
    activityDates: [],
    freezeBalance: 0,
    freezePurchases: [],
    frozenDates: [],
    createdAt: now,
    updatedAt: now,
  };

  await docClient.send(
    new PutCommand({
      TableName: TableName.USERS,
      Item: user,
      ConditionExpression: "attribute_not_exists(id)",
    })
  );

  return user;
}

export async function touchUserLastLogin(
  id: string
): Promise<UserRecord | null> {
  const result = await docClient.send(
    new UpdateCommand({
      TableName: TableName.USERS,
      Key: { id },
      UpdateExpression:
        "set lastLoginAt = :lastLoginAt, updatedAt = :updatedAt",
      ExpressionAttributeValues: {
        ":lastLoginAt": new Date().toISOString(),
        ":updatedAt": new Date().toISOString(),
      },
      ReturnValues: "ALL_NEW",
    })
  );

  return (result.Attributes as UserRecord) ?? null;
}

export async function saveUserTaskProgress(
  id: string,
  taskProgress: TaskProgressRecord,
  completedTaskIds: string[],
  activityDates: string[]
): Promise<UserRecord | null> {
  const result = await docClient.send(
    new UpdateCommand({
      TableName: TableName.USERS,
      Key: { id },
      UpdateExpression:
        "set taskProgress = :taskProgress, completedTaskIds = :completedTaskIds, activityDates = :activityDates, updatedAt = :updatedAt",
      ExpressionAttributeValues: {
        ":taskProgress": taskProgress,
        ":completedTaskIds": completedTaskIds,
        ":activityDates": activityDates,
        ":updatedAt": new Date().toISOString(),
      },
      ReturnValues: "ALL_NEW",
    })
  );

  return (result.Attributes as UserRecord) ?? null;
}

export async function applyFreezePurchase(
  id: string,
  purchase: FreezePurchase
): Promise<UserRecord | null> {
  const result = await docClient.send(
    new UpdateCommand({
      TableName: TableName.USERS,
      Key: { id },
      UpdateExpression:
        "set freezeBalance = if_not_exists(freezeBalance, :zero) + :one, freezePurchases = list_append(if_not_exists(freezePurchases, :emptyList), :purchase), updatedAt = :updatedAt",
      ExpressionAttributeValues: {
        ":zero": 0,
        ":one": 1,
        ":emptyList": [],
        ":purchase": [purchase],
        ":updatedAt": new Date().toISOString(),
      },
      ReturnValues: "ALL_NEW",
    })
  );

  return (result.Attributes as UserRecord) ?? null;
}

export async function consumeFreezeForDate(
  id: string,
  date: string
): Promise<UserRecord | null> {
  try {
    const result = await docClient.send(
      new UpdateCommand({
        TableName: TableName.USERS,
        Key: { id },
        UpdateExpression:
          "set freezeBalance = freezeBalance - :one, frozenDates = list_append(if_not_exists(frozenDates, :emptyList), :dateList), updatedAt = :updatedAt",
        ConditionExpression: "freezeBalance > :zero",
        ExpressionAttributeValues: {
          ":one": 1,
          ":zero": 0,
          ":emptyList": [],
          ":dateList": [date],
          ":updatedAt": new Date().toISOString(),
        },
        ReturnValues: "ALL_NEW",
      })
    );

    return (result.Attributes as UserRecord) ?? null;
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "ConditionalCheckFailedException"
    ) {
      return null;
    }
    throw error;
  }
}
