import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { type, content } = await request.json()

    if (!content || !content.trim()) {
      return NextResponse.json(
        { error: 'Il contenuto non può essere vuoto' },
        { status: 400 }
      )
    }

    let textToAnalyze = content

    // Handle URL type
    if (type === 'url') {
      try {
        const response = await fetch(content)
        textToAnalyze = await response.text()
        // Extract text from HTML
        textToAnalyze = textToAnalyze.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
      } catch (err) {
        return NextResponse.json(
          { error: 'Impossibile recuperare il contenuto dall\'URL' },
          { status: 400 }
        )
      }
    }

    // Handle file type (JSON/CSV parsing)
    if (type === 'file') {
      try {
        // Try parsing as JSON
        const jsonData = JSON.parse(content)
        textToAnalyze = JSON.stringify(jsonData, null, 2)
      } catch {
        // If not JSON, treat as CSV or plain text
        textToAnalyze = content
      }
    }

    // Perform analysis
    const analysis = analyzeText(textToAnalyze)

    return NextResponse.json(analysis)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Errore del server' },
      { status: 500 }
    )
  }
}

function analyzeText(text: string) {
  const words = text.split(/\s+/).filter(w => w.length > 0)
  const lines = text.split('\n')

  // Calculate statistics
  const stats = {
    wordCount: words.length,
    charCount: text.length,
    lineCount: lines.length,
    avgWordLength: words.reduce((sum, w) => sum + w.length, 0) / words.length || 0,
    sentiment: analyzeSentiment(text)
  }

  // Extract keywords (most common words, excluding common stop words)
  const stopWords = new Set(['il', 'lo', 'la', 'i', 'gli', 'le', 'di', 'a', 'da', 'in', 'con', 'su', 'per', 'tra', 'fra', 'e', 'ed', 'o', 'od', 'the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'can', 'may', 'might', 'must', 'of', 'at', 'by', 'for', 'with', 'about', 'against', 'between', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down', 'in', 'out', 'on', 'off', 'over', 'under', 'again', 'further', 'then', 'once'])

  const wordFreq: { [key: string]: number } = {}
  words.forEach(word => {
    const normalized = word.toLowerCase().replace(/[^a-zàèéìòù]/gi, '')
    if (normalized.length > 3 && !stopWords.has(normalized)) {
      wordFreq[normalized] = (wordFreq[normalized] || 0) + 1
    }
  })

  const keywords = Object.entries(wordFreq)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([word]) => word)

  // Extract entities (simplified)
  const entities = extractEntities(text)

  // Generate summary
  const summary = generateSummary(text, lines)

  return {
    stats,
    keywords,
    entities,
    summary,
    originalLength: text.length
  }
}

function analyzeSentiment(text: string): string {
  const positiveWords = ['buono', 'ottimo', 'eccellente', 'fantastico', 'meraviglioso', 'good', 'great', 'excellent', 'amazing', 'wonderful', 'love', 'happy', 'joy', 'success']
  const negativeWords = ['cattivo', 'pessimo', 'terribile', 'orribile', 'bad', 'terrible', 'awful', 'horrible', 'hate', 'sad', 'angry', 'fail', 'problem']

  const lowerText = text.toLowerCase()
  let score = 0

  positiveWords.forEach(word => {
    const matches = (lowerText.match(new RegExp(word, 'g')) || []).length
    score += matches
  })

  negativeWords.forEach(word => {
    const matches = (lowerText.match(new RegExp(word, 'g')) || []).length
    score -= matches
  })

  if (score > 2) return '😊 Positivo'
  if (score < -2) return '😞 Negativo'
  return '😐 Neutro'
}

function extractEntities(text: string) {
  const entities: Array<{ text: string; type: string }> = []

  // Extract capitalized words (potential names/places)
  const capitalizedWords = text.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g) || []
  const uniqueCapitalized = Array.from(new Set(capitalizedWords))

  uniqueCapitalized.slice(0, 10).forEach(word => {
    entities.push({ text: word, type: 'Nome/Luogo' })
  })

  // Extract URLs
  const urls = text.match(/https?:\/\/[^\s]+/g) || []
  urls.slice(0, 5).forEach(url => {
    entities.push({ text: url, type: 'URL' })
  })

  // Extract email addresses
  const emails = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []
  emails.forEach(email => {
    entities.push({ text: email, type: 'Email' })
  })

  return entities
}

function generateSummary(text: string, lines: string[]): string {
  // Take first few sentences or lines as summary
  const sentences = text.match(/[^.!?]+[.!?]+/g) || []

  if (sentences.length > 0) {
    const summary = sentences.slice(0, 3).join(' ').trim()
    return summary.length > 300 ? summary.substring(0, 300) + '...' : summary
  }

  // Fallback to first few lines
  const firstLines = lines.slice(0, 3).join(' ').trim()
  return firstLines.length > 300 ? firstLines.substring(0, 300) + '...' : firstLines
}
