"use client"

import React from "react"
import { useState, useEffect, useMemo } from "react"
import confetti from "canvas-confetti"
import {
  BookOpen,
  Shuffle,
  PenLine,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Check,
  X,
  CircleHelp,
  Keyboard,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

interface WordPair {
  term: string
  definition: string
}

type Screen = "input" | "training" | "results"
type TrainingMode = "flashcards" | "scramble" | "gaps" | "quiz" | "typing"

// Simple background component
function Background() {
  return (
    <div className="fixed inset-0 -z-10 bg-background" />
  )
}

// Toast notification component
function Toast({
  message,
  isVisible,
  onClose,
}: {
  message: string
  isVisible: boolean
  onClose: () => void
}) {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onClose, 3000)
      return () => clearTimeout(timer)
    }
  }, [isVisible, onClose])

  if (!isVisible) return null

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
      <div className="bg-foreground text-background px-6 py-3 rounded-full shadow-lg font-medium">
        {message}
      </div>
    </div>
  )
}

// Input Screen Component
function InputScreen({
  onSubmit,
}: {
  onSubmit: (words: WordPair[]) => void
}) {
  const [inputText, setInputText] = useState("")
  const [showToast, setShowToast] = useState(false)

  const placeholder = `Apple - Яблоко
Environment - Окружающая среда
Conscious - Сознательный
Knowledge - Знание
Beautiful - Красивый`

  const handleSubmit = () => {
    const lines = inputText.trim().split("\n").filter(Boolean)
    const words: WordPair[] = []

    for (const line of lines) {
      // Try different separators
      const separators = [" - ", " – ", " — ", "-", "–", "—", ":"]
      let found = false

      for (const sep of separators) {
        if (line.includes(sep)) {
          const parts = line.split(sep)
          if (parts.length >= 2) {
            words.push({
              term: parts[0].trim(),
              definition: parts.slice(1).join(sep).trim(),
            })
            found = true
            break
          }
        }
      }

      if (!found && line.trim()) {
        // If no separator found, use the whole line as term
        words.push({ term: line.trim(), definition: "" })
      }
    }

    if (words.length === 0) {
      setShowToast(true)
      return
    }

    onSubmit(words)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            Подготовка к диктанту
          </h1>
          <p className="text-muted-foreground text-lg">
            Введите слова для тренировки в формате: Слово - Перевод
          </p>
        </div>

        <div className="bg-card rounded-2xl p-6 shadow-xl border border-border">
          <Textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={placeholder}
            className="min-h-[240px] text-base resize-none border-0 bg-secondary/50 focus-visible:ring-2 focus-visible:ring-primary/50 rounded-xl p-4"
          />
          <Button
            onClick={handleSubmit}
            size="lg"
            className="w-full mt-4 h-14 text-lg font-semibold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Создать карточки
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>

      <Toast
        message="Введите хотя бы одно слово"
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />
    </div>
  )
}

// Flashcard Component
function Flashcard({
  word,
  onKnow,
  onDontKnow,
}: {
  word: WordPair
  onKnow: () => void
  onDontKnow: () => void
}) {
  const [isFlipped, setIsFlipped] = useState(false)

  return (
    <div className="flex flex-col items-center gap-8">
      <div
        className="relative w-full max-w-md h-64 cursor-pointer"
        onClick={() => setIsFlipped(!isFlipped)}
        style={{ perspective: 1000 }}
      >
        <div
          className="w-full h-full relative transition-transform duration-500"
          style={{ 
            transformStyle: "preserve-3d",
            transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)"
          }}
        >
          {/* Front - Russian */}
          <div
            className="absolute inset-0 bg-card rounded-2xl shadow-xl border border-border flex items-center justify-center p-8"
            style={{ backfaceVisibility: "hidden" }}
          >
            <div className="text-center">
              <span className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">
                Русский
              </span>
              <span className="text-3xl md:text-4xl font-bold text-foreground">
                {word.definition}
              </span>
            </div>
          </div>
          {/* Back - English */}
          <div
            className="absolute inset-0 bg-primary text-primary-foreground rounded-2xl shadow-xl flex items-center justify-center p-8"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <div className="text-center">
              <span className="text-xs uppercase tracking-wider mb-2 block opacity-80">
                Английский
              </span>
              <span className="text-3xl md:text-4xl font-bold">
                {word.term}
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="text-muted-foreground text-sm">
        Нажмите на карточку, чтобы перевернуть
      </p>

      <div className="flex gap-4">
        <Button
          onClick={onDontKnow}
          variant="outline"
          size="lg"
          className="h-14 px-8 text-lg font-medium rounded-xl border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground bg-transparent"
        >
          <X className="mr-2 h-5 w-5" />
          Не знаю
        </Button>
        <Button
          onClick={onKnow}
          size="lg"
          className="h-14 px-8 text-lg font-medium rounded-xl bg-success hover:bg-success/90 text-success-foreground"
        >
          <Check className="mr-2 h-5 w-5" />
          Знаю
        </Button>
      </div>
    </div>
  )
}

// Scramble Component
function Scramble({
  word,
  onComplete,
}: {
  word: WordPair
  onComplete: () => void
}) {
  const shuffledLetters = useMemo(() => {
    const letters = word.term.split("")
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[letters[i], letters[j]] = [letters[j], letters[i]]
    }
    return letters.map((letter, index) => ({
      letter,
      id: `${letter}-${index}`,
    }))
  }, [word.term])

  const [availableLetters, setAvailableLetters] = useState(shuffledLetters)
  const [selectedLetters, setSelectedLetters] = useState<
    { letter: string; id: string }[]
  >([])
  const [shakeWrong, setShakeWrong] = useState(false)
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    setAvailableLetters(shuffledLetters)
    setSelectedLetters([])
    setIsComplete(false)
  }, [shuffledLetters])

  const handleLetterClick = (letterObj: { letter: string; id: string }) => {
    const nextExpectedLetter = word.term[selectedLetters.length]

    if (letterObj.letter.toLowerCase() === nextExpectedLetter.toLowerCase()) {
      const newSelected = [...selectedLetters, letterObj]
      setSelectedLetters(newSelected)
      setAvailableLetters(availableLetters.filter((l) => l.id !== letterObj.id))

      if (newSelected.length === word.term.length) {
        setIsComplete(true)
        setTimeout(onComplete, 1000)
      }
    } else {
      setShakeWrong(true)
      setTimeout(() => setShakeWrong(false), 500)
    }
  }

  const handleSelectedLetterClick = (letterObj: {
    letter: string
    id: string
  }) => {
    const index = selectedLetters.findIndex((l) => l.id === letterObj.id)
    if (index !== -1) {
      const removedLetters = selectedLetters.slice(index)
      setSelectedLetters(selectedLetters.slice(0, index))
      setAvailableLetters([...availableLetters, ...removedLetters])
    }
  }

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="text-center">
        <span className="text-sm text-muted-foreground uppercase tracking-wider mb-2 block">
          Соберите слово
        </span>
        <span className="text-2xl md:text-3xl font-bold text-foreground">
          {word.definition}
        </span>
      </div>

      {/* Answer line */}
      <div
        className={cn(
          "min-h-[72px] w-full max-w-md bg-card rounded-2xl border-2 border-dashed flex items-center justify-center flex-wrap gap-2 p-4",
          isComplete && "border-success bg-success/10",
          shakeWrong && "border-destructive bg-destructive/10"
        )}
      >
        {selectedLetters.map((letterObj) => (
          <button
            key={letterObj.id}
            type="button"
            onClick={() => handleSelectedLetterClick(letterObj)}
            className={cn(
              "h-12 min-w-12 px-3 rounded-xl font-bold text-xl transition-colors",
              isComplete
                ? "bg-success text-success-foreground"
                : "bg-primary text-primary-foreground hover:bg-primary/80"
            )}
          >
            {letterObj.letter}
          </button>
        ))}
        {selectedLetters.length === 0 && (
          <span className="text-muted-foreground">
            Нажимайте на буквы ниже
          </span>
        )}
      </div>

      {/* Available letters */}
      <div className="flex flex-wrap justify-center gap-3 max-w-md">
        {availableLetters.map((letterObj) => (
          <button
            key={letterObj.id}
            type="button"
            onClick={() => handleLetterClick(letterObj)}
            className="h-14 min-w-14 px-4 bg-secondary text-secondary-foreground rounded-xl font-bold text-xl hover:bg-secondary/70 transition-colors shadow-sm"
          >
            {letterObj.letter}
          </button>
        ))}
      </div>

      {isComplete && (
        <div className="flex items-center gap-2 text-success font-semibold text-lg">
          <Check className="h-6 w-6" />
          Правильно!
        </div>
      )}
    </div>
  )
}

// Fill Gaps Component
function FillGaps({
  word,
  onComplete,
}: {
  word: WordPair
  onComplete: () => void
}) {
  const { gapWord, missingIndices } = useMemo(() => {
    const letters = word.term.split("")
    const indices: number[] = []
    const numGaps = Math.max(1, Math.floor(letters.length * 0.4))

    while (indices.length < numGaps) {
      const idx = Math.floor(Math.random() * letters.length)
      if (!indices.includes(idx) && letters[idx] !== " ") {
        indices.push(idx)
      }
    }

    const displayed = letters.map((l, i) =>
      indices.includes(i) ? "_" : l
    )

    return {
      gapWord: displayed.join(" "),
      missingIndices: indices.sort((a, b) => a - b),
    }
  }, [word.term])

  const [inputs, setInputs] = useState<string[]>(
    Array(missingIndices.length).fill("")
  )
  const [isComplete, setIsComplete] = useState(false)
  const [isWrong, setIsWrong] = useState(false)

  useEffect(() => {
    setInputs(Array(missingIndices.length).fill(""))
    setIsComplete(false)
    setIsWrong(false)
  }, [missingIndices.length])

  const handleInputChange = (index: number, value: string) => {
    const newInputs = [...inputs]
    newInputs[index] = value.slice(-1)
    setInputs(newInputs)
    setIsWrong(false)

    // Auto-focus next input
    if (value && index < inputs.length - 1) {
      const nextInput = document.getElementById(`gap-input-${index + 1}`)
      nextInput?.focus()
    }
  }

  const handleKeyDown = (
    e: React.KeyboardEvent,
    index: number
  ) => {
    if (e.key === "Enter") {
      checkAnswer()
    } else if (e.key === "Backspace" && !inputs[index] && index > 0) {
      const prevInput = document.getElementById(`gap-input-${index - 1}`)
      prevInput?.focus()
    }
  }

  const checkAnswer = () => {
    const isCorrect = missingIndices.every((idx, i) => {
      return (
        inputs[i]?.toLowerCase() === word.term[idx].toLowerCase()
      )
    })

    if (isCorrect) {
      setIsComplete(true)
      setTimeout(onComplete, 1000)
    } else {
      setIsWrong(true)
    }
  }

  const displayedWord = useMemo(() => {
    const letters = word.term.split("")
    let inputIndex = 0
    return letters.map((letter, i) => {
      if (missingIndices.includes(i)) {
        const currentInputIndex = inputIndex
        inputIndex++
        return (
          <input
            key={i}
            id={`gap-input-${currentInputIndex}`}
            type="text"
            maxLength={1}
            value={inputs[currentInputIndex] || ""}
            onChange={(e) =>
              handleInputChange(currentInputIndex, e.target.value)
            }
            onKeyDown={(e) => handleKeyDown(e, currentInputIndex)}
            className={cn(
              "w-10 h-12 text-center text-2xl font-bold rounded-lg border-2 mx-1 focus:outline-none focus:ring-2 focus:ring-primary",
              isComplete && "border-success bg-success/10 text-success",
              isWrong && "border-destructive bg-destructive/10",
              !isComplete && !isWrong && "border-border bg-card"
            )}
          />
        )
      }
      return (
        <span key={i} className="text-2xl md:text-3xl font-bold mx-0.5">
          {letter}
        </span>
      )
    })
  }, [word.term, missingIndices, inputs, isComplete, isWrong])

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="text-center">
        <span className="text-sm text-muted-foreground uppercase tracking-wider mb-2 block">
          Заполните пропуски
        </span>
        <span className="text-xl md:text-2xl text-muted-foreground">
          {word.definition}
        </span>
      </div>

      <div
        className={cn(
          "flex items-center justify-center flex-wrap gap-1 p-6 bg-card rounded-2xl border border-border shadow-lg",
          isWrong && "border-destructive"
        )}
      >
        {displayedWord}
      </div>

      <Button
        onClick={checkAnswer}
        size="lg"
        className="h-14 px-8 text-lg font-medium rounded-xl"
        disabled={inputs.some((i) => !i)}
      >
        Проверить
        <ArrowRight className="ml-2 h-5 w-5" />
      </Button>

      {isComplete && (
        <div className="flex items-center gap-2 text-success font-semibold text-lg">
          <Check className="h-6 w-6" />
          Правильно!
        </div>
      )}
    </div>
  )
}

// Quiz Component (Multiple Choice)
function Quiz({
  word,
  allWords,
  onComplete,
}: {
  word: WordPair
  allWords: WordPair[]
  onComplete: (correct: boolean) => void
}) {
  const options = useMemo(() => {
    const wrongOptions = allWords
      .filter((w) => w.term !== word.term)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
    
    const allOptions = [...wrongOptions, word].sort(() => Math.random() - 0.5)
    return allOptions
  }, [word, allWords])

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)

  const handleSelect = (index: number) => {
    if (showResult) return
    setSelectedIndex(index)
    setShowResult(true)
    
    const isCorrect = options[index].term === word.term
    setTimeout(() => {
      onComplete(isCorrect)
      setSelectedIndex(null)
      setShowResult(false)
    }, 1200)
  }

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="text-center">
        <span className="text-sm text-muted-foreground uppercase tracking-wider mb-2 block">
          Выберите правильный перевод
        </span>
        <span className="text-2xl md:text-3xl font-bold text-foreground">
          {word.definition}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg">
        {options.map((option, index) => {
          const isCorrect = option.term === word.term
          const isSelected = selectedIndex === index
          
          return (
            <button
              key={option.term}
              type="button"
              onClick={() => handleSelect(index)}
              disabled={showResult}
              className={cn(
                "p-6 rounded-2xl border-2 text-lg font-semibold transition-all text-left",
                !showResult && "border-border bg-card hover:border-primary hover:bg-primary/5",
                showResult && isCorrect && "border-success bg-success/10 text-success",
                showResult && isSelected && !isCorrect && "border-destructive bg-destructive/10 text-destructive",
                showResult && !isSelected && !isCorrect && "border-border bg-card opacity-50"
              )}
            >
              <span className="text-muted-foreground text-sm mr-2">
                {String.fromCharCode(65 + index)}.
              </span>
              {option.term}
            </button>
          )
        })}
      </div>

      {showResult && (
        <div
          className={cn(
            "flex items-center gap-2 font-semibold text-lg",
            options[selectedIndex!]?.term === word.term ? "text-success" : "text-destructive"
          )}
        >
          {options[selectedIndex!]?.term === word.term ? (
            <>
              <Check className="h-6 w-6" />
              Правильно!
            </>
          ) : (
            <>
              <X className="h-6 w-6" />
              Неправильно
            </>
          )}
        </div>
      )}
    </div>
  )
}

// Typing Component (Full Word Input)
function Typing({
  word,
  onComplete,
}: {
  word: WordPair
  onComplete: (correct: boolean) => void
}) {
  const [input, setInput] = useState("")
  const [showResult, setShowResult] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)

  useEffect(() => {
    setInput("")
    setShowResult(false)
    setIsCorrect(false)
  }, [word])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const correct = input.trim().toLowerCase() === word.term.toLowerCase()
    setIsCorrect(correct)
    setShowResult(true)

    setTimeout(() => {
      onComplete(correct)
    }, 1500)
  }

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="text-center">
        <span className="text-sm text-muted-foreground uppercase tracking-wider mb-2 block">
          Напишите слово по-английски
        </span>
        <span className="text-2xl md:text-3xl font-bold text-foreground">
          {word.definition}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-md">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={showResult}
          placeholder="Введите слово..."
          autoFocus
          className={cn(
            "w-full h-16 px-6 text-xl text-center font-semibold rounded-2xl border-2 transition-all focus:outline-none focus:ring-2 focus:ring-primary/50",
            !showResult && "border-border bg-card",
            showResult && isCorrect && "border-success bg-success/10 text-success",
            showResult && !isCorrect && "border-destructive bg-destructive/10 text-destructive"
          )}
        />

        {!showResult && (
          <Button
            type="submit"
            size="lg"
            disabled={!input.trim()}
            className="w-full h-14 mt-4 text-lg font-medium rounded-xl"
          >
            Проверить
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        )}
      </form>

      {showResult && (
        <div className="text-center">
          <div
            className={cn(
              "flex items-center justify-center gap-2 font-semibold text-lg mb-2",
              isCorrect ? "text-success" : "text-destructive"
            )}
          >
            {isCorrect ? (
              <>
                <Check className="h-6 w-6" />
                Правильно!
              </>
            ) : (
              <>
                <X className="h-6 w-6" />
                Неправильно
              </>
            )}
          </div>
          {!isCorrect && (
            <p className="text-muted-foreground">
              Правильный ответ: <span className="font-bold text-foreground">{word.term}</span>
            </p>
          )}
        </div>
      )}
    </div>
  )
}

// Training Screen Component
function TrainingScreen({
  words,
  onFinish,
}: {
  words: WordPair[]
  onFinish: (known: number) => void
}) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [mode, setMode] = useState<TrainingMode>("flashcards")
  const [knownCount, setKnownCount] = useState(0)

  const currentWord = words[currentIndex]
  const progress = ((currentIndex + 1) / words.length) * 100

  const handleNext = (known: boolean) => {
    if (known) setKnownCount((c) => c + 1)

    if (currentIndex < words.length - 1) {
      setCurrentIndex((i) => i + 1)
    } else {
      onFinish(known ? knownCount + 1 : knownCount)
    }
  }

  const modes = [
    { id: "flashcards" as const, label: "Карточки", icon: BookOpen },
    { id: "scramble" as const, label: "Конструктор", icon: Shuffle },
    { id: "gaps" as const, label: "Пропуски", icon: PenLine },
    { id: "quiz" as const, label: "Тест", icon: CircleHelp },
    { id: "typing" as const, label: "Написание", icon: Keyboard },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="text-sm font-medium text-muted-foreground">
              Слово {currentIndex + 1} из {words.length}
            </div>
            <Button
              variant="outline"
              onClick={() => onFinish(knownCount)}
              className="rounded-full"
            >
              Завершить
            </Button>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </header>

      {/* Mode selector */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex justify-center gap-2 flex-wrap">
          {modes.map((m) => (
            <Button
              key={m.id}
              variant={mode === m.id ? "default" : "secondary"}
              onClick={() => setMode(m.id)}
              className="rounded-full"
            >
              <m.icon className="mr-2 h-4 w-4" />
              {m.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Training content */}
      <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
        <div key={`${currentIndex}-${mode}`} className="w-full">
          {mode === "flashcards" && (
            <Flashcard
              word={currentWord}
              onKnow={() => handleNext(true)}
              onDontKnow={() => handleNext(false)}
            />
          )}
          {mode === "scramble" && (
            <Scramble
              word={currentWord}
              onComplete={() => handleNext(true)}
            />
          )}
          {mode === "gaps" && (
            <FillGaps
              word={currentWord}
              onComplete={() => handleNext(true)}
            />
          )}
          {mode === "quiz" && (
            <Quiz
              word={currentWord}
              allWords={words}
              onComplete={(correct) => handleNext(correct)}
            />
          )}
          {mode === "typing" && (
            <Typing
              word={currentWord}
              onComplete={(correct) => handleNext(correct)}
            />
          )}
        </div>
      </main>
    </div>
  )
}

// Results Screen Component
function ResultsScreen({
  totalWords,
  knownWords,
  onRestart,
}: {
  totalWords: number
  knownWords: number
  onRestart: () => void
}) {
  useEffect(() => {
    // Trigger confetti
    const duration = 3000
    const animationEnd = Date.now() + duration

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min
    }

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now()

      if (timeLeft <= 0) {
        clearInterval(interval)
        return
      }

      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#6366f1", "#8b5cf6", "#a855f7"],
      })
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#6366f1", "#8b5cf6", "#a855f7"],
      })
    }, 50)

    return () => clearInterval(interval)
  }, [])

  const percentage = Math.round((knownWords / totalWords) * 100)

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-primary/10 mb-8">
          <Sparkles className="h-16 w-16 text-primary" />
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
          Тренировка завершена!
        </h1>

        <p className="text-xl text-muted-foreground mb-2">
          Выучено слов: {knownWords} из {totalWords}
        </p>

        <div className="text-6xl font-bold text-primary mb-8">
          {percentage}%
        </div>

        <Button
          onClick={onRestart}
          size="lg"
          className="h-14 px-8 text-lg font-semibold rounded-xl"
        >
          <RotateCcw className="mr-2 h-5 w-5" />
          Начать заново
        </Button>
      </div>
    </div>
  )
}

// Main App Component
export default function LinguistFlow() {
  const [screen, setScreen] = useState<Screen>("input")
  const [words, setWords] = useState<WordPair[]>([])
  const [knownWords, setKnownWords] = useState(0)

  const handleStartTraining = (parsedWords: WordPair[]) => {
    setWords(parsedWords)
    setScreen("training")
  }

  const handleFinishTraining = (known: number) => {
    setKnownWords(known)
    setScreen("results")
  }

  const handleRestart = () => {
    setWords([])
    setKnownWords(0)
    setScreen("input")
  }

  return (
    <>
      <Background />
      {screen === "input" && (
        <InputScreen onSubmit={handleStartTraining} />
      )}
      {screen === "training" && (
        <TrainingScreen
          words={words}
          onFinish={handleFinishTraining}
        />
      )}
      {screen === "results" && (
        <ResultsScreen
          totalWords={words.length}
          knownWords={knownWords}
          onRestart={handleRestart}
        />
      )}
    </>
  )
}
