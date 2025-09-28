import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Plus, User, Trophy, BarChart3, ArrowLeft, Save, Trash2, TrendingUp, Download, Play } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts'
import './App.css'
import gymnastCoverImage from './assets/gymnast-cover.png'

// Beispieldaten für Demo-Zwecke
const sampleData = [
  {
    id: '1',
    name: 'Emma Müller',
    scores: [
      { id: '1', discipline: 'Sprung', dScore: 5.2, eScore: 8.5, deductions: 0.1, totalScore: 13.6, date: '2024-01-15' },
      { id: '2', discipline: 'Barren', dScore: 4.8, eScore: 8.2, deductions: 0.3, totalScore: 12.7, date: '2024-01-15' },
      { id: '3', discipline: 'Balken', dScore: 5.0, eScore: 8.8, deductions: 0.2, totalScore: 13.6, date: '2024-01-15' },
      { id: '4', discipline: 'Boden', dScore: 5.4, eScore: 8.6, deductions: 0.0, totalScore: 14.0, date: '2024-01-15' },
      { id: '5', discipline: 'Sprung', dScore: 5.4, eScore: 8.7, deductions: 0.0, totalScore: 14.1, date: '2024-01-22' },
      { id: '6', discipline: 'Barren', dScore: 5.0, eScore: 8.4, deductions: 0.1, totalScore: 13.3, date: '2024-01-22' }
    ],
    createdAt: '2024-01-10T10:00:00.000Z'
  },
  {
    id: '2',
    name: 'Lena Schmidt',
    scores: [
      { id: '7', discipline: 'Sprung', dScore: 4.9, eScore: 8.3, deductions: 0.2, totalScore: 13.0, date: '2024-01-16' },
      { id: '8', discipline: 'Balken', dScore: 5.1, eScore: 8.9, deductions: 0.1, totalScore: 13.9, date: '2024-01-16' },
      { id: '9', discipline: 'Boden', dScore: 5.3, eScore: 8.4, deductions: 0.0, totalScore: 13.7, date: '2024-01-16' }
    ],
    createdAt: '2024-01-11T10:00:00.000Z'
  }
]

function App() {
  const [gymnasts, setGymnasts] = useState([])
  const [currentView, setCurrentView] = useState('cover') // 'cover', 'home', 'detail', 'addScore', 'addGymnast'
  const [selectedGymnast, setSelectedGymnast] = useState(null)
  const [newGymnastName, setNewGymnastName] = useState('')
  const [newScore, setNewScore] = useState({
    discipline: 'Sprung',
    dScore: '',
    totalScore: '', // Nur noch totalScore statt eScore und deductions
    date: new Date().toISOString().split('T')[0]
  })

  // Load data from localStorage on component mount
  useEffect(() => {
    try {
      const savedGymnasts = localStorage.getItem('turn-app-gymnasts')
      if (savedGymnasts) {
        const parsedGymnasts = JSON.parse(savedGymnasts)
        console.log('Loaded gymnasts from localStorage:', parsedGymnasts)
        setGymnasts(parsedGymnasts)
      } else {
        // Wenn keine Daten vorhanden sind, lade Beispieldaten
        console.log('Loading sample data')
        setGymnasts(sampleData)
      }
    } catch (error) {
      console.error('Error loading gymnasts from localStorage:', error)
      // Bei Fehler, lade Beispieldaten
      setGymnasts(sampleData)
    }
  }, [])

  // Save data to localStorage whenever gymnasts change
  useEffect(() => {
    try {
      console.log('Saving gymnasts to localStorage:', gymnasts)
      localStorage.setItem('turn-app-gymnasts', JSON.stringify(gymnasts))
    } catch (error) {
      console.error('Error saving gymnasts to localStorage:', error)
    }
  }, [gymnasts])

  const addGymnast = () => {
    if (newGymnastName.trim()) {
      const newGymnast = {
        id: Date.now().toString(),
        name: newGymnastName.trim(),
        scores: [],
        createdAt: new Date().toISOString()
      }
      console.log('Adding new gymnast:', newGymnast)
      setGymnasts(prevGymnasts => [...prevGymnasts, newGymnast])
      setNewGymnastName('')
      setCurrentView('home')
    }
  }

  const deleteGymnast = (id) => {
    setGymnasts(prevGymnasts => prevGymnasts.filter(g => g.id !== id))
    if (selectedGymnast && selectedGymnast.id === id) {
      setSelectedGymnast(null)
      setCurrentView('home')
    }
  }

  const addScore = () => {
    if (selectedGymnast && newScore.dScore && newScore.totalScore) {
      const dScore = parseFloat(newScore.dScore)
      const totalScore = parseFloat(newScore.totalScore)
      // E-Note und Abzüge werden nicht direkt eingegeben, können aber für die Anzeige berechnet werden
      const eScore = Math.max(0, totalScore - dScore) // Einfache Annahme für E-Note
      const deductions = 0; // Keine Abzüge mehr direkt eingeben

      const score = {
        id: Date.now().toString(),
        discipline: newScore.discipline,
        dScore,
        eScore: parseFloat(eScore.toFixed(1)), // E-Note auf eine Dezimalstelle runden
        deductions,
        totalScore,
        date: newScore.date
      }

      console.log('Adding new score:', score)

      const updatedGymnasts = gymnasts.map(g => 
        g.id === selectedGymnast.id 
          ? { ...g, scores: [...g.scores, score] }
          : g
      )
      setGymnasts(updatedGymnasts)
      
      // Update selected gymnast
      const updatedSelectedGymnast = updatedGymnasts.find(g => g.id === selectedGymnast.id)
      setSelectedGymnast(updatedSelectedGymnast)
      
      setNewScore({
        discipline: 'Sprung',
        dScore: '',
        totalScore: '',
        date: new Date().toISOString().split('T')[0]
      })
      setCurrentView('detail')
    }
  }

  const exportData = () => {
    const dataStr = JSON.stringify(gymnasts, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    
    const exportFileDefaultName = `turnerinnen-daten-${new Date().toISOString().split('T')[0]}.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  const getAverageScore = (gymnast, discipline = null) => {
    const scores = discipline 
      ? gymnast.scores.filter(s => s.discipline === discipline)
      : gymnast.scores
    
    if (scores.length === 0) return 0
    return (scores.reduce((sum, score) => sum + score.totalScore, 0) / scores.length).toFixed(2)
  }

  const getBestScore = (gymnast, discipline = null) => {
    const scores = discipline 
      ? gymnast.scores.filter(s => s.discipline === discipline)
      : gymnast.scores
    
    if (scores.length === 0) return 0
    return Math.max(...scores.map(s => s.totalScore)).toFixed(2)
  }

  const getProgressData = (gymnast) => {
    const sortedScores = gymnast.scores
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map((score, index) => ({
        attempt: index + 1,
        score: score.totalScore,
        date: new Date(score.date).toLocaleDateString('de-DE'),
        discipline: score.discipline
      }))
    return sortedScores
  }

  const getDisciplineData = (gymnast) => {
    const disciplines = ['Sprung', 'Barren', 'Balken', 'Boden']
    return disciplines.map(discipline => {
      const disciplineScores = gymnast.scores.filter(s => s.discipline === discipline)
      const average = disciplineScores.length > 0 
        ? disciplineScores.reduce((sum, score) => sum + score.totalScore, 0) / disciplineScores.length
        : 0
      const best = disciplineScores.length > 0 
        ? Math.max(...disciplineScores.map(s => s.totalScore))
        : 0
      
      return {
        discipline,
        average: parseFloat(average.toFixed(2)),
        best: parseFloat(best.toFixed(2)),
        count: disciplineScores.length
      }
    })
  }

  const getRadarData = (gymnast) => {
    const disciplines = ['Sprung', 'Barren', 'Balken', 'Boden']
    return disciplines.map(discipline => {
      const disciplineScores = gymnast.scores.filter(s => s.discipline === discipline)
      const average = disciplineScores.length > 0 
        ? disciplineScores.reduce((sum, score) => sum + score.totalScore, 0) / disciplineScores.length
        : 0
      
      return {
        discipline,
        score: parseFloat(average.toFixed(1)),
        fullMark: 20
      }
    })
  }

  // Cover View - Deckblatt
  if (currentView === 'cover') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md mx-auto text-center">
          {/* Turnerin Bild */}
          <div className="mb-8 relative">
            <div className="w-64 h-64 mx-auto mb-6 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center shadow-2xl overflow-hidden">
              <img src={gymnastCoverImage} alt="Turnerin" className="w-full h-full object-cover" />
            </div>
            
            {/* Animierte Kreise im Hintergrund */}
            <div className="absolute -top-4 -left-4 w-8 h-8 bg-blue-200 rounded-full opacity-60 animate-pulse"></div>
            <div className="absolute -bottom-4 -right-4 w-6 h-6 bg-purple-200 rounded-full opacity-60 animate-pulse delay-300"></div>
            <div className="absolute top-1/2 -right-8 w-4 h-4 bg-pink-200 rounded-full opacity-60 animate-pulse delay-700"></div>
          </div>

          {/* App Name */}
          <div className="mb-12">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
              Turn Statistik
            </h1>
            <p className="text-lg text-gray-600 mb-2">
              Professionelle Punkteerfassung für Turnerinnen
            </p>
            <p className="text-sm text-gray-500">
              Sprung • Barren • Balken • Boden
            </p>
          </div>

          {/* Start Button */}
          <Button 
            onClick={() => setCurrentView('home')}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          >
            <Play className="w-5 h-5 mr-2" />
            App starten
          </Button>

          {/* Features Preview */}
          <div className="mt-12 grid grid-cols-2 gap-4 text-sm">
            <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 shadow-sm">
              <Trophy className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <p className="text-gray-700 font-medium">Bewertungen</p>
              <p className="text-gray-500 text-xs">D-Note & Gesamtpunktzahl</p>
            </div>
            <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 shadow-sm">
              <BarChart3 className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <p className="text-gray-700 font-medium">Statistiken</p>
              <p className="text-gray-500 text-xs">Diagramme & Analysen</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Home View - List of Gymnasts
  if (currentView === 'home') {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Turn Statistik</h1>
            <div className="flex space-x-2">
              <Button 
                variant="outline"
                onClick={exportData}
                className="rounded-full w-12 h-12 p-0"
              >
                <Download className="w-5 h-5" />
              </Button>
              <Button 
                onClick={() => setCurrentView('addGymnast')}
                className="rounded-full w-12 h-12 p-0"
              >
                <Plus className="w-6 h-6" />
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            {gymnasts.length === 0 ? (
              <Card className="text-center py-8">
                <CardContent>
                  <User className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Noch keine Turnerinnen erfasst</p>
                  <p className="text-sm text-gray-400 mt-2">
                    Tippe auf das + um eine neue Turnerin hinzuzufügen
                  </p>
                </CardContent>
              </Card>
            ) : (
              gymnasts.map(gymnast => (
                <Card 
                  key={gymnast.id} 
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => {
                    console.log('Selecting gymnast:', gymnast)
                    setSelectedGymnast(gymnast)
                    setCurrentView('detail')
                  }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{gymnast.name}</h3>
                        <p className="text-sm text-gray-500">
                          {gymnast.scores.length} Bewertungen
                        </p>
                        {gymnast.scores.length > 0 && (
                          <p className="text-sm text-gray-600">
                            Ø {getAverageScore(gymnast)} Punkte
                          </p>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary">
                          {gymnast.scores.length > 0 ? getBestScore(gymnast) : '0.00'}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteGymnast(gymnast.id)
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">Turn Statistik Features</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Turnerinnen verwalten und Punkte erfassen</li>
              <li>• D-Note und Gesamtpunktzahl dokumentieren</li>
              <li>• Statistiken und Leistungsentwicklung</li>
              <li>• Visuelle Diagramme für alle Disziplinen</li>
              <li>• Daten-Export für Backup und Analyse</li>
            </ul>
          </div>
        </div>
      </div>
    )
  }

  // Add Gymnast View
  if (currentView === 'addGymnast') {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center mb-6">
            <Button 
              variant="ghost" 
              onClick={() => setCurrentView('home')}
              className="mr-3"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-semibold">Neue Turnerin</h1>
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Name der Turnerin</Label>
                  <Input
                    id="name"
                    value={newGymnastName}
                    onChange={(e) => setNewGymnastName(e.target.value)}
                    placeholder="Name eingeben..."
                    className="mt-1"
                  />
                </div>
                <div className="flex space-x-3 pt-4">
                  <Button 
                    onClick={addGymnast}
                    disabled={!newGymnastName.trim()}
                    className="flex-1"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Speichern
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setNewGymnastName('')
                      setCurrentView('home')
                    }}
                    className="flex-1"
                  >
                    Abbrechen
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Add Score View
  if (currentView === 'addScore') {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center mb-6">
            <Button 
              variant="ghost" 
              onClick={() => setCurrentView('detail')}
              className="mr-3"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-semibold">Neue Bewertung</h1>
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div>
                  <Label>Disziplin</Label>
                  <Tabs 
                    value={newScore.discipline} 
                    onValueChange={(value) => setNewScore({...newScore, discipline: value})}
                    className="mt-2"
                  >
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="Sprung">Sprung</TabsTrigger>
                      <TabsTrigger value="Barren">Barren</TabsTrigger>
                    </TabsList>
                    <TabsList className="grid w-full grid-cols-2 mt-2">
                      <TabsTrigger value="Balken">Balken</TabsTrigger>
                      <TabsTrigger value="Boden">Boden</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="dScore">D-Note (Schwierigkeit)</Label>
                    <Input
                      id="dScore"
                      type="number"
                      step="0.1"
                      value={newScore.dScore}
                      onChange={(e) => setNewScore({...newScore, dScore: e.target.value})}
                      placeholder="0.0"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="totalScore">Gesamtpunktzahl</Label>
                    <Input
                      id="totalScore"
                      type="number"
                      step="0.1"
                      value={newScore.totalScore}
                      onChange={(e) => setNewScore({...newScore, totalScore: e.target.value})}
                      placeholder="0.0"
                      className="mt-1"
                    />
                  </div>
                </div>

                {/* E-Note und Abzüge werden nicht mehr direkt eingegeben */}
                {/* <div>
                  <Label htmlFor="deductions">Zusätzliche Abzüge</Label>
                  <Input
                    id="deductions"
                    type="number"
                    step="0.1"
                    value={newScore.deductions}
                    onChange={(e) => setNewScore({...newScore, deductions: e.target.value})}
                    placeholder="0.0"
                    className="mt-1"
                  />
                </div> */}

                <div>
                  <Label htmlFor="date">Datum</Label>
                  <Input
                    id="date"
                    type="date"
                    value={newScore.date}
                    onChange={(e) => setNewScore({...newScore, date: e.target.value})}
                    className="mt-1"
                  />
                </div>

                {newScore.dScore && newScore.totalScore && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Berechnete E-Note:</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {(parseFloat(newScore.totalScore) - parseFloat(newScore.dScore)).toFixed(2)}
                    </p>
                  </div>
                )}

                <div className="flex space-x-3 pt-4">
                  <Button 
                    onClick={addScore}
                    disabled={!newScore.dScore || !newScore.totalScore}
                    className="flex-1"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Speichern
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setCurrentView('detail')}
                    className="flex-1"
                  >
                    Abbrechen
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Detail View - Selected Gymnast
  if (currentView === 'detail' && selectedGymnast) {
    const disciplines = ['Sprung', 'Barren', 'Balken', 'Boden']
    const progressData = getProgressData(selectedGymnast)
    const disciplineData = getDisciplineData(selectedGymnast)
    const radarData = getRadarData(selectedGymnast)
    
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <Button 
                variant="ghost" 
                onClick={() => setCurrentView('home')}
                className="mr-3"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <h1 className="text-xl font-semibold">{selectedGymnast.name}</h1>
            </div>
            <Button 
              onClick={() => setCurrentView('addScore')}
              className="rounded-full w-10 h-10 p-0"
            >
              <Plus className="w-5 h-5" />
            </Button>
          </div>

          <Tabs defaultValue="scores" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="scores">Bewertungen</TabsTrigger>
              <TabsTrigger value="stats">Statistik</TabsTrigger>
              <TabsTrigger value="charts">Diagramme</TabsTrigger>
            </TabsList>

            <TabsContent value="scores" className="space-y-3">
              {selectedGymnast.scores.length === 0 ? (
                <Card className="text-center py-8">
                  <CardContent>
                    <Trophy className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-500">Noch keine Bewertungen</p>
                    <p className="text-sm text-gray-400 mt-2">
                      Tippe auf das + um eine Bewertung hinzuzufügen
                    </p>
                  </CardContent>
                </Card>
              ) : (
                selectedGymnast.scores
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map(score => (
                    <Card key={score.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant="outline">{score.discipline}</Badge>
                          <span className="text-sm text-gray-500">
                            {new Date(score.date).toLocaleDateString('de-DE')}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-sm">
                          <div>
                            <p className="text-gray-500">D-Note</p>
                            <p className="font-semibold">{score.dScore.toFixed(1)}</p>
                          </div>
                          <div>
                            <p className="text-gray-500">E-Note</p>
                            <p className="font-semibold">{score.eScore.toFixed(1)}</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Gesamt</p>
                            <p className="font-bold text-blue-600">{score.totalScore.toFixed(2)}</p>
                          </div>
                        </div>
                        {score.deductions > 0 && (
                          <p className="text-sm text-red-500 mt-2">
                            Abzüge: -{score.deductions.toFixed(1)}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))
              )}
            </TabsContent>

            <TabsContent value="stats" className="space-y-3">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2" />
                    Gesamtstatistik
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Durchschnitt</p>
                      <p className="text-xl font-bold">{getAverageScore(selectedGymnast)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Bestleistung</p>
                      <p className="text-xl font-bold text-green-600">{getBestScore(selectedGymnast)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {disciplines.map(discipline => {
                const disciplineScores = selectedGymnast.scores.filter(s => s.discipline === discipline)
                if (disciplineScores.length === 0) return null

                return (
                  <Card key={discipline}>
                    <CardHeader>
                      <CardTitle className="text-lg">{discipline}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Versuche</p>
                          <p className="font-semibold">{disciplineScores.length}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Durchschnitt</p>
                          <p className="font-semibold">{getAverageScore(selectedGymnast, discipline)}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Bestleistung</p>
                          <p className="font-semibold text-green-600">{getBestScore(selectedGymnast, discipline)}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </TabsContent>

            <TabsContent value="charts" className="space-y-4">
              {selectedGymnast.scores.length === 0 ? (
                <Card className="text-center py-8">
                  <CardContent>
                    <TrendingUp className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-500">Keine Daten für Diagramme</p>
                    <p className="text-sm text-gray-400 mt-2">
                      Füge Bewertungen hinzu, um Diagramme zu sehen
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {progressData.length > 1 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Leistungsentwicklung</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={progressData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="attempt" />
                              <YAxis />
                              <Tooltip 
                                formatter={(value, name) => [value.toFixed(2), 'Punkte']}
                                labelFormatter={(label) => `Versuch ${label}`}
                              />
                              <Line 
                                type="monotone" 
                                dataKey="score" 
                                stroke="#2563eb" 
                                strokeWidth={2}
                                dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Disziplinen-Vergleich</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={disciplineData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="discipline" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="average" fill="#3b82f6" name="Durchschnitt" />
                            <Bar dataKey="best" fill="#10b981" name="Bestleistung" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>

                  {radarData.some(d => d.score > 0) && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Stärken-Profil</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={radarData}>
                              <PolarGrid />
                              <PolarAngleAxis dataKey="discipline" />
                              <PolarRadiusAxis angle={90} domain={[0, 20]} />
                              <Radar
                                name="Durchschnitt"
                                dataKey="score"
                                stroke="#2563eb"
                                fill="#2563eb"
                                fillOpacity={0.3}
                              />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    )
  }

  return null
}

export default App
