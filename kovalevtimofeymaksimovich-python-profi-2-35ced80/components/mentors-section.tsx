"use client";

import { useState, type ReactNode } from "react";
import {
  Bitcoin,
  Bot,
  BrainCircuit,
  Code2,
  Database,
  Gamepad2,
  Server,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type TopicId = "python" | "web" | "data" | "ai";

type CharacterId = "bitcoin" | "alice" | "paipai";

type CharacterStyles = {
  text: string;
  border: string;
  ring: string;
  glow: string;
  gradient: string;
  chip: string;
  soft: string;
};

type Lesson = {
  explanation: string;
  code: string;
};

type Character = {
  id: CharacterId;
  name: string;
  role: string;
  quote: string;
  icon: LucideIcon;
  styles: CharacterStyles;
  lessons: Record<TopicId, Lesson>;
};

const topics: { id: TopicId; label: string; icon: LucideIcon }[] = [
  { id: "python", label: "Основы Python", icon: Code2 },
  { id: "web", label: "Сайты и боты", icon: Server },
  { id: "data", label: "Базы данных и API", icon: Database },
  { id: "ai", label: "Машинное обучение и AI", icon: BrainCircuit },
];

const characters: Character[] = [
  {
    id: "bitcoin",
    name: "Биткоин",
    role: "Ведущий урока",
    quote: "Спокойно и по шагам: сначала база, потом деньги.",
    icon: Bitcoin,
    styles: {
      text: "text-amber-300",
      border: "border-amber-400/50",
      ring: "ring-amber-400/30",
      glow: "shadow-[0_0_45px_-15px_rgba(251,191,36,0.75)]",
      gradient: "from-amber-400 to-orange-500",
      chip: "bg-amber-400/10 text-amber-200",
      soft: "bg-amber-400/[0.06]",
    },
    lessons: {
      python: {
        explanation:
          "Функция — твой первый инструмент: она упаковывает повторяющиеся действия в одну строку вызова. Начинаем с приветствия и цикла по темам урока.",
        code: `# Биткоин объясняет базу: функция — первый инструмент
def greet(name: str) -> str:
    return f"Привет, {name}!"

for lesson in ["переменные", "функции", "списки"]:
    print(greet("студент"), "учим", lesson)`,
      },
      web: {
        explanation:
          "Сайт на Python начинается с одного маршрута. Flask принимает запрос и возвращает ответ — этого достаточно для первой страницы в портфолио.",
        code: `# Простой сайт на Flask за пару строк
from flask import Flask

app = Flask(__name__)

@app.route("/")
def home() -> str:
    return "Мой первый сайт на Python!"

if __name__ == "__main__":
    app.run(debug=True)`,
      },
      data: {
        explanation:
          "База данных хранит записи, а SQL-запрос достаёт нужные. Здесь берём учеников из SQLite и печатаем рейтинг по баллам.",
        code: `import sqlite3

connection = sqlite3.connect("school.db")
cursor = connection.cursor()

cursor.execute("SELECT name, score FROM students ORDER BY score DESC")
for name, score in cursor.fetchall():
    print(f"{name}: {score} баллов")

connection.close()`,
      },
      ai: {
        explanation:
          "Модель машинного обучения находит закономерность в числах. Обучим линейную регрессию на четырёх точках и предскажем пятый доход.",
        code: `from sklearn.linear_model import LinearRegression

model = LinearRegression()
model.fit([[1], [2], [3], [4]], [100, 200, 300, 400])

income = model.predict([[5]])
print(f"Прогноз дохода: {income[0]:.0f} ₽")`,
      },
    },
  },
  {
    id: "alice",
    name: "Алиса",
    role: "Виртуальный ассистент",
    quote: "Я рядом 24/7 и всегда подскажу нужную команду.",
    icon: Bot,
    styles: {
      text: "text-fuchsia-300",
      border: "border-fuchsia-400/50",
      ring: "ring-fuchsia-400/30",
      glow: "shadow-[0_0_45px_-15px_rgba(232,121,249,0.75)]",
      gradient: "from-fuchsia-400 to-purple-500",
      chip: "bg-fuchsia-400/10 text-fuchsia-200",
      soft: "bg-fuchsia-400/[0.06]",
    },
    lessons: {
      python: {
        explanation:
          "Списки и циклы убирают рутину: один раз опиши план, и Python пройдёт по всем пунктам сам, аккуратно нумеруя шаги.",
        code: `# Алиса подсказывает: списки и циклы решают рутину
topics = ["основы", "сайты", "данные", "AI"]

def show_plan(items: list[str]) -> None:
    for index, item in enumerate(items, start=1):
        print(f"{index}. {item}")

show_plan(topics)`,
      },
      web: {
        explanation:
          "Бот — это тот же сайт, только общается в мессенджере. Подключим Telegram и добавим команду /help, которая отвечает пользователю.",
        code: `# Бот-ассистент отвечает на команду /help
from telegram import Update
from telegram.ext import Application, CommandHandler

async def help_command(update: Update, context) -> None:
    await update.message.reply_text("Я Алиса, готова помочь с Python!")

app = Application.builder().token("TOKEN").build()
app.add_handler(CommandHandler("help", help_command))
app.run_polling()`,
      },
      data: {
        explanation:
          "API отдаёт данные по HTTP, а Python превращает ответ в удобный словарь. Запросим курс валют и достанем нужное значение.",
        code: `import requests

url = "https://api.exchangerate.host/latest?base=USD&symbols=RUB"
response = requests.get(url, timeout=10)
rates = response.json()["rates"]

print(f"1 USD = {rates['RUB']:.2f} RUB")`,
      },
      ai: {
        explanation:
          "Кластеризация сама находит группы в данных. KMeans разложит учеников по уровням, даже если мы не подписывали их вручную.",
        code: `from sklearn.cluster import KMeans

students = [[3, 1], [4, 2], [10, 9], [11, 8]]
model = KMeans(n_clusters=2, random_state=0, n_init="auto")
model.fit(students)

print("Группы студентов:", model.labels_)`,
      },
    },
  },
  {
    id: "paipai",
    name: "Пай-Пай",
    role: "Геймер-инструктор",
    quote: "Прокачивай скилл, собирай XP и переходи на новый уровень.",
    icon: Gamepad2,
    styles: {
      text: "text-emerald-300",
      border: "border-emerald-400/50",
      ring: "ring-emerald-400/30",
      glow: "shadow-[0_0_45px_-15px_rgba(52,211,153,0.75)]",
      gradient: "from-emerald-400 to-teal-500",
      chip: "bg-emerald-400/10 text-emerald-200",
      soft: "bg-emerald-400/[0.06]",
    },
    lessons: {
      python: {
        explanation:
          "Словарь — это инвентарь персонажа. Складываем опыт, сами считаем новый уровень и сразу видим результат в консоли.",
        code: `# Пай-Пай: прокачай уровень персонажа через словарь
hero = {"name": "Python", "level": 1, "xp": 0}

def gain_xp(hero: dict, amount: int) -> dict:
    hero["xp"] += amount
    hero["level"] = hero["xp"] // 100 + 1
    return hero

print(gain_xp(hero, 250))`,
      },
      web: {
        explanation:
          "Игровой бот принимает аргументы команды и считает очки. Одна строка суммирует все числа, которые прислал игрок.",
        code: `# Игровой бот считает победные очки
from telegram import Update
from telegram.ext import Application, CommandHandler

async def score(update: Update, context) -> None:
    points = sum(int(number) for number in context.args)
    await update.message.reply_text(f"Твой счёт: {points} XP")

app = Application.builder().token("TOKEN").build()
app.add_handler(CommandHandler("score", score))
app.run_polling()`,
      },
      data: {
        explanation:
          "Публичный API — это сундук с данными. Забираем JSON репозитория и достаём из него звёзды, чтобы показать счёт проекта.",
        code: `import json
import urllib.request

with urllib.request.urlopen("https://api.github.com/repos/python/cpython") as response:
    repo = json.load(response)

print(f"{repo['name']}: {repo['stargazers_count']} звёзд")`,
      },
      ai: {
        explanation:
          "Дерево решений учится на прошлых ходах и предлагает следующий. Тренируем бота на победах и поражениях — как в настоящей игре.",
        code: `from sklearn.tree import DecisionTreeClassifier

# 1 — выиграл, 0 — проиграл
moves = [[1, 0], [0, 1], [1, 1], [0, 0]]
results = [1, 0, 1, 0]

bot = DecisionTreeClassifier()
bot.fit(moves, results)

print("Следующий ход выиграет:", bot.predict([[1, 0]])[0])`,
      },
    },
  },
];

const pythonPattern =
  /(#[^\n]*)|("""[\s\S]*?"""|"[^"\n]*"|'[^'\n]*')|(\b(?:def|return|for|in|if|else|elif|import|from|as|class|await|async|True|False|None|and|or|not|while|with|lambda|try|except|print)\b)|(\b\d+(?:\.\d+)?\b)/g;

function highlightPython(code: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  pythonPattern.lastIndex = 0;
  while ((match = pythonPattern.exec(code)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <span key={key++} className="text-slate-300">
          {code.slice(lastIndex, match.index)}
        </span>
      );
    }

    const className = match[1]
      ? "text-slate-500"
      : match[2]
        ? "text-emerald-300"
        : match[3]
          ? "text-fuchsia-300"
          : "text-amber-300";

    nodes.push(
      <span key={key++} className={className}>
        {match[0]}
      </span>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < code.length) {
    nodes.push(
      <span key={key++} className="text-slate-300">
        {code.slice(lastIndex)}
      </span>
    );
  }

  return nodes;
}

export function MentorsSection() {
  const [activeCharacterId, setActiveCharacterId] =
    useState<CharacterId>("bitcoin");
  const [activeTopicId, setActiveTopicId] = useState<TopicId>("python");

  const activeCharacter =
    characters.find((character) => character.id === activeCharacterId) ??
    characters[0];
  const activeTopic =
    topics.find((topic) => topic.id === activeTopicId) ?? topics[0];
  const activeLesson = activeCharacter.lessons[activeTopic.id];

  return (
    <section
      id="mentors"
      className="animate-in fade-in slide-in-from-bottom-4 space-y-8 duration-700 [animation-delay:280ms]"
    >
      <div className="space-y-2">
        <Badge
          variant="outline"
          className="border-cyan-400/30 bg-cyan-400/10 text-cyan-200"
        >
          <Sparkles className="size-3.5" />
          Команда наставников
        </Badge>
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Выбери своего наставника
        </h2>
        <p className="max-w-2xl text-slate-400">
          У каждого персонажа свой стиль и подача. Нажми на карточку — и справка
          под ней обновится под выбранного героя.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {characters.map((character) => {
          const isActive = character.id === activeCharacterId;
          return (
            <button
              key={character.id}
              type="button"
              onClick={() => setActiveCharacterId(character.id)}
              aria-pressed={isActive}
              className={cn(
                "group relative flex h-full flex-col gap-4 overflow-hidden rounded-2xl border bg-slate-900/60 p-5 text-left ring-1 backdrop-blur transition duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40",
                isActive
                  ? cn(
                      character.styles.border,
                      character.styles.ring,
                      character.styles.glow,
                      "scale-[1.02]"
                    )
                  : "border-white/10 ring-white/5 hover:border-white/25"
              )}
            >
              {isActive ? (
                <Badge
                  className={cn(
                    "absolute right-3 top-3 border-0 bg-gradient-to-r text-slate-950",
                    character.styles.gradient
                  )}
                >
                  Выбран
                </Badge>
              ) : null}

              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-slate-950 shadow-lg transition group-hover:scale-105",
                    character.styles.gradient
                  )}
                >
                  <character.icon className="h-7 w-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">
                    {character.name}
                  </h3>
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
                      character.styles.chip
                    )}
                  >
                    {character.role}
                  </span>
                </div>
              </div>

              <p
                className={cn(
                  "rounded-xl border border-white/5 p-3 text-sm leading-relaxed",
                  character.styles.soft,
                  "text-slate-300"
                )}
              >
                «{character.quote}»
              </p>

              <div
                className={cn(
                  "mt-auto flex items-center gap-2 text-xs font-medium",
                  isActive ? character.styles.text : "text-slate-500"
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    isActive
                      ? cn("bg-gradient-to-r", character.styles.gradient)
                      : "bg-slate-600"
                  )}
                />
                {isActive ? "Справка обновлена" : "Показать справку"}
              </div>
            </button>
          );
        })}
      </div>

      <Card
        className={cn(
          "border bg-slate-900/60 py-0 text-white ring-1 backdrop-blur transition-colors duration-300",
          activeCharacter.styles.border,
          activeCharacter.styles.ring
        )}
      >
        <CardContent className="space-y-6 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-slate-950",
                  activeCharacter.styles.gradient
                )}
              >
                <activeCharacter.icon className="h-6 w-6" />
              </div>
              <div>
                <div className="text-sm text-slate-400">
                  Справка от{" "}
                  <span className={activeCharacter.styles.text}>
                    {activeCharacter.name}
                  </span>
                </div>
                <div className="text-lg font-semibold text-white">
                  {activeTopic.label}
                </div>
              </div>
            </div>
            <Badge
              variant="outline"
              className={cn("border-white/10", activeCharacter.styles.text)}
            >
              Python · пример
            </Badge>
          </div>

          <div
            role="tablist"
            aria-label="Темы справки"
            className="flex flex-wrap gap-2"
          >
            {topics.map((topic) => {
              const isActive = topic.id === activeTopicId;
              return (
                <button
                  key={topic.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTopicId(topic.id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40",
                    isActive
                      ? cn(
                          "border-transparent bg-gradient-to-r font-semibold text-slate-950",
                          activeCharacter.styles.gradient
                        )
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white"
                  )}
                >
                  <topic.icon className="h-4 w-4" />
                  {topic.label}
                </button>
              );
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-white">
                {activeTopic.label}
              </h3>
              <p className="text-sm leading-relaxed text-slate-300">
                {activeLesson.explanation}
              </p>
              <p
                className={cn(
                  "text-sm font-medium",
                  activeCharacter.styles.text
                )}
              >
                — {activeCharacter.name}, {activeCharacter.role.toLowerCase()}
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#080811]">
              <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                <span className="ml-2 font-mono text-xs text-slate-400">
                  {activeTopic.id}_lesson.py
                </span>
              </div>
              <pre className="overflow-x-auto p-4 text-left text-xs leading-relaxed sm:text-sm">
                <code className="font-mono">
                  {highlightPython(activeLesson.code)}
                </code>
              </pre>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
