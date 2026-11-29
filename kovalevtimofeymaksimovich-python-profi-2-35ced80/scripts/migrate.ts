import {
  DynamoDBClient,
  CreateTableCommand,
  DescribeTableCommand,
  ListTablesCommand,
  UpdateTableCommand,
  waitUntilTableExists,
} from "@aws-sdk/client-dynamodb";
import { TABLE_SCHEMAS, TABLE_NAMES } from "../lib/schema";

const client = new DynamoDBClient({
  endpoint: process.env.DOCUMENT_API_ENDPOINT,
  region: process.env.DOCUMENT_API_REGION ?? "ru-central1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? "",
  },
});

const TABLES = TABLE_NAMES.map((name) => TABLE_SCHEMAS[name]);

async function migrate() {
  console.log("🔧 Запуск миграций DynamoDB...");

  const { TableNames = [] } = await client.send(new ListTablesCommand({}));

  for (const table of TABLES) {
    if (TableNames.includes(table.name)) {
      console.log(`  ✓ Таблица существует: ${table.name}`);

      const expectedIndexes = table.globalSecondaryIndexes ?? [];
      if (expectedIndexes.length > 0) {
        const described = await client.send(
          new DescribeTableCommand({ TableName: table.name })
        );
        const existingIndexes = new Set(
          (described.Table?.GlobalSecondaryIndexes ?? []).map(
            (index) => index.IndexName
          )
        );
        const missingIndexes = expectedIndexes.filter(
          (index) => !existingIndexes.has(index.IndexName)
        );

        if (missingIndexes.length > 0) {
          console.log(
            `  Добавление индексов для ${table.name}: ${missingIndexes
              .map((index) => index.IndexName)
              .join(", ")}...`
          );

          await client.send(
            new UpdateTableCommand({
              TableName: table.name,
              AttributeDefinitions: table.attributeDefinitions,
              GlobalSecondaryIndexUpdates: missingIndexes.map((index) => ({
                Create: index,
              })),
            })
          );

          await waitUntilTableExists(
            { client, maxWaitTime: 120 },
            { TableName: table.name }
          );

          console.log(`  ✓ Индексы обновлены: ${table.name}`);
        }
      }

      continue;
    }

    console.log(`  Создание таблицы: ${table.name}...`);

    await client.send(
      new CreateTableCommand({
        TableName: table.name,
        KeySchema: table.keySchema,
        AttributeDefinitions: table.attributeDefinitions,
        ...(table.globalSecondaryIndexes?.length
          ? { GlobalSecondaryIndexes: table.globalSecondaryIndexes }
          : {}),
        BillingMode: "PAY_PER_REQUEST",
      })
    );

    console.log(`  Ожидание активации ${table.name}...`);
    await waitUntilTableExists(
      { client, maxWaitTime: 120 },
      { TableName: table.name }
    );

    console.log(`  ✓ Создана: ${table.name}`);
  }

  console.log("🎉 Миграции завершены!");
}

migrate().catch((e) => {
  console.error("❌ Ошибка миграции:", e);
  process.exit(1);
});
