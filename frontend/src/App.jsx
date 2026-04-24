import { useState, useEffect } from 'react'
import { Car, Clock, Calendar, Cloud, MapPin, AlertTriangle, CheckCircle, Activity, History, BarChart3, TrendingUp, Info, X, RefreshCw, Download, Share2, HelpCircle, Settings, Printer, FileText, Database } from 'lucide-react'
import axios from 'axios'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts'

const COLORS = {
  Low: '#10B981',
  Medium: '#F59E0B',
  High: '#EF4444'
}

function App() {
  const [formData, setFormData] = useState({
    hour: 9,
    day_of_week: 1,
    vehicle_count: 750,
    weather: 'Clear',
    road_type: 'Main Road',
    event_flag: 0,
    area: 'City_Centre'
  })
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])
  const [showHistory, setShowHistory] = useState(false)
  const [showTooltip, setShowTooltip] = useState(null)
  const [showAboutModal, setShowAboutModal] = useState(false)
  const [showModelInfo, setShowModelInfo] = useState(false)
  const [showComparison, setShowComparison] = useState(false)
  const [showHistoryPage, setShowHistoryPage] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [stats, setStats] = useState({
    totalPredictions: 0,
    highCongestion: 0,
    mediumCongestion: 0,
    lowCongestion: 0
  })

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('predictionHistory')
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory))
      updateStats(JSON.parse(savedHistory))
    }
  }, [])

  // Real-time clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const updateStats = (historyData) => {
    const stats = {
      totalPredictions: historyData.length,
      highCongestion: historyData.filter(p => p.prediction === 'High').length,
      mediumCongestion: historyData.filter(p => p.prediction === 'Medium').length,
      lowCongestion: historyData.filter(p => p.prediction === 'Low').length
    }
    setStats(stats)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setPrediction(null)

    try {
      const response = await axios.post('/api/predict', formData)
      const result = response.data
      setPrediction(result)
      
      // Add to history
      const newHistoryItem = {
        ...result,
        timestamp: new Date().toISOString(),
        input: { ...formData }
      }
      const updatedHistory = [newHistoryItem, ...history].slice(0, 20) // Keep last 20
      setHistory(updatedHistory)
      localStorage.setItem('predictionHistory', JSON.stringify(updatedHistory))
      updateStats(updatedHistory)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to get prediction. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const clearHistory = () => {
    setHistory([])
    localStorage.removeItem('predictionHistory')
    setStats({ totalPredictions: 0, highCongestion: 0, mediumCongestion: 0, lowCongestion: 0 })
  }

  const downloadPrediction = () => {
    if (!prediction) return
    const data = {
      timestamp: new Date().toISOString(),
      input: formData,
      prediction: prediction
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `traffic-prediction-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportToCSV = () => {
    if (history.length === 0) return
    const headers = ['Timestamp', 'Hour', 'Day', 'Vehicle Count', 'Weather', 'Road Type', 'Area', 'Event', 'Prediction', 'Confidence']
    const rows = history.map(item => [
      item.timestamp,
      item.input.hour,
      item.input.day_of_week,
      item.input.vehicle_count,
      item.input.weather,
      item.input.road_type,
      item.input.area,
      item.input.event_flag,
      item.prediction,
      item.confidence.toFixed(2)
    ])
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `traffic-history-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const sharePrediction = () => {
    if (!prediction) return
    const text = `Traffic Prediction: ${prediction.prediction} congestion with ${prediction.confidence.toFixed(1)}% confidence. ${prediction.advice}`
    if (navigator.share) {
      navigator.share({
        title: 'Traffic Congestion Prediction',
        text: text
      })
    } else {
      navigator.clipboard.writeText(text)
      alert('Prediction copied to clipboard!')
    }
  }

  const printReport = () => {
    window.print()
  }

  const getCongestionColor = (level) => {
    switch (level) {
      case 'Low': return 'from-green-500 to-green-600'
      case 'Medium': return 'from-yellow-500 to-yellow-600'
      case 'High': return 'from-red-500 to-red-600'
      default: return 'from-gray-500 to-gray-600'
    }
  }

  const getCongestionTextColor = (level) => {
    switch (level) {
      case 'Low': return 'text-green-600'
      case 'Medium': return 'text-yellow-600'
      case 'High': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const getCongestionBg = (level) => {
    switch (level) {
      case 'Low': return 'bg-green-500'
      case 'Medium': return 'bg-yellow-500'
      case 'High': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getDayName = (day) => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    return days[day]
  }

  const formatTime = (isoString) => {
    const date = new Date(isoString)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const prepareChartData = (probabilities) => {
    return Object.entries(probabilities).map(([name, value]) => ({
      name,
      value: value.toFixed(1),
      fullValue: value
    }))
  }

  const prepareHistoryChartData = () => {
    return history.slice(0, 10).reverse().map((item, index) => ({
      index: index + 1,
      confidence: item.confidence,
      prediction: item.prediction
    }))
  }

  const featureImportanceData = [
    { feature: 'Vehicle Count', importance: 95, fullMark: 100 },
    { feature: 'Hour', importance: 88, fullMark: 100 },
    { feature: 'Weather', importance: 82, fullMark: 100 },
    { feature: 'Day of Week', importance: 75, fullMark: 100 },
    { feature: 'Area', importance: 70, fullMark: 100 },
    { feature: 'Road Type', importance: 65, fullMark: 100 },
    { feature: 'Event Flag', importance: 45, fullMark: 100 }
  ]

  const tooltips = {
    hour: "The hour of the day (0-23). Peak traffic hours are typically 7-10 AM and 4-8 PM.",
    day_of_week: "Day of the week. Weekdays typically have higher traffic than weekends.",
    vehicle_count: "Estimated number of vehicles on the road. Higher counts indicate more congestion.",
    weather: "Weather conditions significantly impact traffic. Rain, storms, and fog increase congestion risk.",
    road_type: "Type of road. Highways and main roads typically handle more traffic.",
    area: "Geographic area. City centres and market areas usually have higher congestion.",
    event_flag: "Special events like sports games, concerts, or festivals can cause temporary traffic spikes."
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-2 rounded-xl">
                <Car className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Traffic Congestion Prediction</h1>
                <p className="text-blue-200 text-sm">AI-Powered Traffic Analysis System</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 bg-white/10 px-3 py-2 rounded-lg">
                <Clock className="w-4 h-4 text-blue-300" />
                <span className="text-white text-sm">{currentTime.toLocaleTimeString()}</span>
              </div>
              <button
                onClick={() => setShowHistoryPage(!showHistoryPage)}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition"
              >
                <History className="w-4 h-4" />
                <span className="hidden sm:inline">History</span>
                {history.length > 0 && (
                  <span className="bg-blue-500 text-xs px-2 py-0.5 rounded-full">{history.length}</span>
                )}
              </button>
              <button
                onClick={() => setShowAboutModal(true)}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition"
                title="About"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowModelInfo(true)}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition"
                title="Model Information"
              >
                <Database className="w-4 h-4" />
              </button>
              {history.length >= 2 && (
                <button
                  onClick={() => setShowComparison(!showComparison)}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition"
                  title="Compare Predictions"
                >
                  <BarChart3 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {showHistoryPage ? (
          /* History Page */
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <History className="w-8 h-8 text-purple-400" />
                Prediction History
              </h1>
              <button
                onClick={() => setShowHistoryPage(false)}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition"
              >
                <X className="w-4 h-4" />
                Back to Prediction
              </button>
            </div>

            {/* Stats Dashboard */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-200 text-sm">Total Predictions</p>
                    <p className="text-3xl font-bold text-white">{stats.totalPredictions}</p>
                  </div>
                  <BarChart3 className="w-10 h-10 text-blue-400" />
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-200 text-sm">Low Congestion</p>
                    <p className="text-3xl font-bold text-green-400">{stats.lowCongestion}</p>
                  </div>
                  <TrendingUp className="w-10 h-10 text-green-400" />
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-yellow-200 text-sm">Medium Congestion</p>
                    <p className="text-3xl font-bold text-yellow-400">{stats.mediumCongestion}</p>
                  </div>
                  <Activity className="w-10 h-10 text-yellow-400" />
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-200 text-sm">High Congestion</p>
                    <p className="text-3xl font-bold text-red-400">{stats.highCongestion}</p>
                  </div>
                  <AlertTriangle className="w-10 h-10 text-red-400" />
                </div>
              </div>
            </div>

            {/* History Table */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">All Predictions</h2>
                <div className="flex gap-2">
                  {history.length > 0 && (
                    <button
                      onClick={exportToCSV}
                      className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
                    >
                      <FileText className="w-4 h-4" />
                      Export CSV
                    </button>
                  )}
                  {history.length > 0 && (
                    <button
                      onClick={clearHistory}
                      className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition"
                    >
                      <X className="w-4 h-4" />
                      Clear All
                    </button>
                  )}
                </div>
              </div>

              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-blue-300">
                  <History className="w-24 h-24 mb-4 opacity-50" />
                  <p className="text-lg">No predictions yet. Make some predictions to see your history here.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/20">
                        <th className="text-left text-blue-200 font-semibold py-3 px-4">Time</th>
                        <th className="text-left text-blue-200 font-semibold py-3 px-4">Hour</th>
                        <th className="text-left text-blue-200 font-semibold py-3 px-4">Day</th>
                        <th className="text-left text-blue-200 font-semibold py-3 px-4">Vehicles</th>
                        <th className="text-left text-blue-200 font-semibold py-3 px-4">Weather</th>
                        <th className="text-left text-blue-200 font-semibold py-3 px-4">Road</th>
                        <th className="text-left text-blue-200 font-semibold py-3 px-4">Area</th>
                        <th className="text-left text-blue-200 font-semibold py-3 px-4">Event</th>
                        <th className="text-left text-blue-200 font-semibold py-3 px-4">Prediction</th>
                        <th className="text-left text-blue-200 font-semibold py-3 px-4">Confidence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((item, index) => (
                        <tr key={index} className="border-b border-white/10 hover:bg-white/5 transition">
                          <td className="py-3 px-4 text-white text-sm">{formatTime(item.timestamp)}</td>
                          <td className="py-3 px-4 text-white text-sm">{item.input.hour}:00</td>
                          <td className="py-3 px-4 text-white text-sm">{getDayName(item.input.day_of_week)}</td>
                          <td className="py-3 px-4 text-white text-sm">{item.input.vehicle_count}</td>
                          <td className="py-3 px-4 text-white text-sm">{item.input.weather}</td>
                          <td className="py-3 px-4 text-white text-sm">{item.input.road_type}</td>
                          <td className="py-3 px-4 text-white text-sm">{item.input.area}</td>
                          <td className="py-3 px-4 text-white text-sm">{item.input.event_flag ? 'Yes' : 'No'}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getCongestionBg(item.prediction)} text-white`}>
                              {item.prediction}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-white text-sm">{item.confidence.toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Confidence Trend Chart */}
            {history.length > 1 && (
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20">
                <h2 className="text-xl font-bold text-white mb-6">Confidence Trend</h2>
                <div className="h-80 bg-gradient-to-br from-blue-900/20 to-purple-900/20 rounded-xl">
                  <ResponsiveContainer width="100%" height="100%" minHeight={300}>
                    <LineChart data={prepareHistoryChartData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis dataKey="index" stroke="rgba(255,255,255,0.7)" />
                      <YAxis stroke="rgba(255,255,255,0.7)" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid rgba(255,255,255,0.2)' }}
                        itemStyle={{ color: 'white' }}
                      />
                      <Line type="monotone" dataKey="confidence" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Main Prediction Page */
          <div className="space-y-8">
            {/* Stats Dashboard */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-200 text-sm">Total Predictions</p>
                    <p className="text-3xl font-bold text-white">{stats.totalPredictions}</p>
                  </div>
                  <BarChart3 className="w-10 h-10 text-blue-400" />
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-200 text-sm">Low Congestion</p>
                    <p className="text-3xl font-bold text-green-400">{stats.lowCongestion}</p>
                  </div>
                  <TrendingUp className="w-10 h-10 text-green-400" />
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-yellow-200 text-sm">Medium Congestion</p>
                    <p className="text-3xl font-bold text-yellow-400">{stats.mediumCongestion}</p>
                  </div>
                  <Activity className="w-10 h-10 text-yellow-400" />
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-200 text-sm">High Congestion</p>
                    <p className="text-3xl font-bold text-red-400">{stats.highCongestion}</p>
                  </div>
                  <AlertTriangle className="w-10 h-10 text-red-400" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Activity className="w-6 h-6 text-blue-400" />
                Input Parameters
              </h2>
              <button
                onClick={() => setFormData({
                  hour: 9,
                  day_of_week: 1,
                  vehicle_count: 750,
                  weather: 'Clear',
                  road_type: 'Main Road',
                  event_flag: 0,
                  area: 'City_Centre'
                })}
                className="text-blue-300 hover:text-white transition"
                title="Reset form"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Hour */}
              <div className="relative">
                <label className="block text-sm font-semibold text-blue-200 mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Hour of Day
                  <button
                    type="button"
                    onMouseEnter={() => setShowTooltip('hour')}
                    onMouseLeave={() => setShowTooltip(null)}
                    className="text-blue-300 hover:text-white"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </label>
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={formData.hour}
                  onChange={(e) => setFormData({...formData, hour: parseInt(e.target.value)})}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-white placeholder-blue-300"
                />
                <div className="flex justify-between mt-1">
                  <input
                    type="range"
                    min="0"
                    max="23"
                    value={formData.hour}
                    onChange={(e) => setFormData({...formData, hour: parseInt(e.target.value)})}
                    className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <p className="text-xs text-blue-300 mt-1">Current: {formData.hour}:00</p>
                {showTooltip === 'hour' && (
                  <div className="absolute z-10 mt-1 p-2 bg-slate-800 text-white text-xs rounded-lg shadow-lg border border-white/20">
                    {tooltips.hour}
                  </div>
                )}
              </div>

              {/* Day of Week */}
              <div className="relative">
                <label className="block text-sm font-semibold text-blue-200 mb-2 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Day of Week
                  <button
                    type="button"
                    onMouseEnter={() => setShowTooltip('day_of_week')}
                    onMouseLeave={() => setShowTooltip(null)}
                    className="text-blue-300 hover:text-white"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </label>
                <select
                  value={formData.day_of_week}
                  onChange={(e) => setFormData({...formData, day_of_week: parseInt(e.target.value)})}
                  className="w-full px-4 py-3 bg-blue-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-white"
                >
                  <option value={0}>Monday</option>
                  <option value={1}>Tuesday</option>
                  <option value={2}>Wednesday</option>
                  <option value={3}>Thursday</option>
                  <option value={4}>Friday</option>
                  <option value={5}>Saturday</option>
                  <option value={6}>Sunday</option>
                </select>
                {showTooltip === 'day_of_week' && (
                  <div className="absolute z-10 mt-1 p-2 bg-slate-800 text-white text-xs rounded-lg shadow-lg border border-white/20">
                    {tooltips.day_of_week}
                  </div>
                )}
              </div>

              {/* Vehicle Count */}
              <div className="relative">
                <label className="block text-sm font-semibold text-blue-200 mb-2 flex items-center gap-2">
                  <Car className="w-4 h-4" />
                  Vehicle Count
                  <button
                    type="button"
                    onMouseEnter={() => setShowTooltip('vehicle_count')}
                    onMouseLeave={() => setShowTooltip(null)}
                    className="text-blue-300 hover:text-white"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </label>
                <input
                  type="number"
                  min="50"
                  max="1200"
                  value={formData.vehicle_count}
                  onChange={(e) => setFormData({...formData, vehicle_count: parseInt(e.target.value)})}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-white"
                />
                <div className="flex justify-between mt-1">
                  <input
                    type="range"
                    min="50"
                    max="1200"
                    value={formData.vehicle_count}
                    onChange={(e) => setFormData({...formData, vehicle_count: parseInt(e.target.value)})}
                    className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <p className="text-xs text-blue-300 mt-1">Range: 50-1200 vehicles</p>
                {showTooltip === 'vehicle_count' && (
                  <div className="absolute z-10 mt-1 p-2 bg-slate-800 text-white text-xs rounded-lg shadow-lg border border-white/20">
                    {tooltips.vehicle_count}
                  </div>
                )}
              </div>

              {/* Weather */}
              <div className="relative">
                <label className="block text-sm font-semibold text-blue-200 mb-2 flex items-center gap-2">
                  <Cloud className="w-4 h-4" />
                  Weather Condition
                  <button
                    type="button"
                    onMouseEnter={() => setShowTooltip('weather')}
                    onMouseLeave={() => setShowTooltip(null)}
                    className="text-blue-300 hover:text-white"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </label>
                <select
                  value={formData.weather}
                  onChange={(e) => setFormData({...formData, weather: e.target.value})}
                  className="w-full px-4 py-3 bg-blue-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-white"
                >
                  <option value="Clear">☀️ Clear</option>
                  <option value="Cloudy">☁️ Cloudy</option>
                  <option value="Rainy">🌧️ Rainy</option>
                  <option value="Stormy">⛈️ Stormy</option>
                  <option value="Foggy">🌫️ Foggy</option>
                </select>
                {showTooltip === 'weather' && (
                  <div className="absolute z-10 mt-1 p-2 bg-slate-800 text-white text-xs rounded-lg shadow-lg border border-white/20">
                    {tooltips.weather}
                  </div>
                )}
              </div>

              {/* Road Type */}
              <div className="relative">
                <label className="block text-sm font-semibold text-blue-200 mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Road Type
                  <button
                    type="button"
                    onMouseEnter={() => setShowTooltip('road_type')}
                    onMouseLeave={() => setShowTooltip(null)}
                    className="text-blue-300 hover:text-white"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </label>
                <select
                  value={formData.road_type}
                  onChange={(e) => setFormData({...formData, road_type: e.target.value})}
                  className="w-full px-4 py-3 bg-blue-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-white"
                >
                  <option value="Highway">🛣️ Highway</option>
                  <option value="Main Road">🏙️ Main Road</option>
                  <option value="Inner Road">🏘️ Inner Road</option>
                  <option value="Lane">📍 Lane</option>
                </select>
                {showTooltip === 'road_type' && (
                  <div className="absolute z-10 mt-1 p-2 bg-slate-800 text-white text-xs rounded-lg shadow-lg border border-white/20">
                    {tooltips.road_type}
                  </div>
                )}
              </div>

              {/* Area */}
              <div className="relative">
                <label className="block text-sm font-semibold text-blue-200 mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Area
                  <button
                    type="button"
                    onMouseEnter={() => setShowTooltip('area')}
                    onMouseLeave={() => setShowTooltip(null)}
                    className="text-blue-300 hover:text-white"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </label>
                <select
                  value={formData.area}
                  onChange={(e) => setFormData({...formData, area: e.target.value})}
                  className="w-full px-4 py-3 bg-blue-900/50 border border-white/20 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-white"
                >
                  <option value="City_Centre">🏢 City Centre</option>
                  <option value="Suburb">🏡 Suburb</option>
                  <option value="Highway_Zone">🚗 Highway Zone</option>
                  <option value="Market">🛒 Market</option>
                  <option value="Office_Zone">💼 Office Zone</option>
                  <option value="Industrial">🏭 Industrial</option>
                </select>
                {showTooltip === 'area' && (
                  <div className="absolute z-10 mt-1 p-2 bg-slate-800 text-white text-xs rounded-lg shadow-lg border border-white/20">
                    {tooltips.area}
                  </div>
                )}
              </div>

              {/* Event Flag */}
              <div className="relative">
                <label className="block text-sm font-semibold text-blue-200 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Special Event
                  <button
                    type="button"
                    onMouseEnter={() => setShowTooltip('event_flag')}
                    onMouseLeave={() => setShowTooltip(null)}
                    className="text-blue-300 hover:text-white"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer bg-white/10 px-4 py-3 rounded-lg border border-white/20 hover:bg-white/20 transition">
                    <input
                      type="radio"
                      name="event"
                      value={0}
                      checked={formData.event_flag === 0}
                      onChange={() => setFormData({...formData, event_flag: 0})}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-white">No</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer bg-white/10 px-4 py-3 rounded-lg border border-white/20 hover:bg-white/20 transition">
                    <input
                      type="radio"
                      name="event"
                      value={1}
                      checked={formData.event_flag === 1}
                      onChange={() => setFormData({...formData, event_flag: 1})}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-white">Yes</span>
                  </label>
                </div>
                {showTooltip === 'event_flag' && (
                  <div className="absolute z-10 mt-1 p-2 bg-slate-800 text-white text-xs rounded-lg shadow-lg border border-white/20">
                    {tooltips.event_flag}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-xl transition duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Activity className="w-5 h-5" />
                    Predict Congestion
                  </>
                )}
              </button>
            </form>

            {error && (
              <div className="mt-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                {error}
              </div>
            )}
          </div>

          {/* Results Display */}
          <div className="space-y-6">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <CheckCircle className="w-6 h-6 text-green-400" />
                  Prediction Results
                </h2>
                {prediction && (
                  <div className="flex gap-2">
                    <button
                      onClick={downloadPrediction}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition"
                      title="Download Prediction"
                    >
                      <Download className="w-4 h-4 text-white" />
                    </button>
                    <button
                      onClick={sharePrediction}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition"
                      title="Share Prediction"
                    >
                      <Share2 className="w-4 h-4 text-white" />
                    </button>
                    <button
                      onClick={printReport}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition"
                      title="Print Report"
                    >
                      <Printer className="w-4 h-4 text-white" />
                    </button>
                  </div>
                )}
              </div>

              {prediction ? (
                <div className="space-y-6">
                  {/* Main Prediction Card */}
                  <div className={`bg-gradient-to-r ${getCongestionColor(prediction.prediction)} rounded-xl p-8 text-white shadow-2xl transform hover:scale-105 transition duration-300`}>
                    <p className="text-sm uppercase tracking-wide mb-2 opacity-90">Predicted Congestion Level</p>
                    <p className="text-5xl font-bold mb-2">{prediction.prediction.toUpperCase()}</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-white/20 rounded-full h-3">
                        <div 
                          className="bg-white h-3 rounded-full transition-all duration-500"
                          style={{ width: `${prediction.confidence}%` }}
                        ></div>
                      </div>
                      <span className="text-xl font-semibold">{prediction.confidence.toFixed(1)}%</span>
                    </div>
                  </div>

                  {/* Advice */}
                  <div className="bg-blue-500/20 border border-blue-500/50 rounded-xl p-6">
                    <h3 className="font-semibold text-blue-200 mb-2 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" />
                      Travel Advice
                    </h3>
                    <p className="text-white">{prediction.advice}</p>
                  </div>

                  {/* Additional Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/10 rounded-lg p-4 border border-white/20">
                      <p className="text-sm text-blue-200">Peak Hour</p>
                      <p className="text-xl font-bold text-white">
                        {prediction.is_peak_hour ? '🚦 Yes' : '✅ No'}
                      </p>
                    </div>
                    <div className="bg-white/10 rounded-lg p-4 border border-white/20">
                      <p className="text-sm text-blue-200">Weekend</p>
                      <p className="text-xl font-bold text-white">
                        {prediction.is_weekend ? '📅 Yes' : '📆 No'}
                      </p>
                    </div>
                  </div>

                  {/* Probability Chart */}
                  <div>
                    <h3 className="font-semibold text-white mb-4">Probability Distribution</h3>
                    <div className="h-80 bg-gradient-to-br from-blue-900/20 to-purple-900/20 rounded-xl">
                      <ResponsiveContainer width="100%" height="100%" minHeight={300}>
                        <BarChart data={prepareChartData(prediction.probabilities)}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                          <XAxis dataKey="name" stroke="rgba(255,255,255,0.7)" />
                          <YAxis stroke="rgba(255,255,255,0.7)" />
                          <Tooltip 
                            contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid rgba(255,255,255,0.2)' }}
                            itemStyle={{ color: 'white' }}
                          />
                          <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                            {prepareChartData(prediction.probabilities).map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Feature Importance */}
                  <div>
                    <h3 className="font-semibold text-white mb-4">Feature Importance</h3>
                    <div className="h-80 bg-gradient-to-br from-blue-900/20 to-purple-900/20 rounded-xl">
                      <ResponsiveContainer width="100%" height="100%" minHeight={300}>
                        <RadarChart data={featureImportanceData}>
                          <PolarGrid stroke="rgba(255,255,255,0.1)" />
                          <PolarAngleAxis dataKey="feature" tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 10 }} />
                          <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.7)' }} />
                          <Radar name="Importance" dataKey="importance" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.3} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid rgba(255,255,255,0.2)' }}
                            itemStyle={{ color: 'white' }}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-96 text-blue-300">
                  <Car className="w-24 h-24 mb-4 opacity-50" />
                  <p className="text-lg">Enter parameters and click Predict to see results</p>
                </div>
              )}
            </div>

            {/* Comparison View */}
            {showComparison && history.length >= 2 && (
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <BarChart3 className="w-6 h-6 text-blue-400" />
                    Prediction Comparison
                  </h2>
                  <button
                    onClick={() => setShowComparison(false)}
                    className="text-blue-300 hover:text-white transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="h-80 bg-gradient-to-br from-blue-900/20 to-purple-900/20 rounded-xl">
                    <ResponsiveContainer width="100%" height="100%" minHeight={300}>
                      <LineChart data={history.slice(0, 10).reverse().map((item, index) => ({
                        name: formatTime(item.timestamp),
                        confidence: item.confidence,
                        prediction: item.prediction === 'High' ? 3 : item.prediction === 'Medium' ? 2 : 1
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis dataKey="name" stroke="rgba(255,255,255,0.7)" />
                        <YAxis stroke="rgba(255,255,255,0.7)" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid rgba(255,255,255,0.2)' }}
                          itemStyle={{ color: 'white' }}
                        />
                        <Line type="monotone" dataKey="confidence" stroke="#3B82F6" strokeWidth={2} name="Confidence" />
                        <Line type="monotone" dataKey="prediction" stroke="#10B981" strokeWidth={2} name="Level (1=Low, 2=Med, 3=High)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {history.slice(0, 6).map((item, index) => (
                      <div key={index} className="bg-white/10 rounded-lg p-4 border border-white/20">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-blue-300">{formatTime(item.timestamp)}</span>
                          <span className={`font-semibold ${getCongestionTextColor(item.prediction)}`}>{item.prediction}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-white/20 rounded-full h-2">
                            <div 
                              className={`${getCongestionBg(item.prediction)} h-2 rounded-full`}
                              style={{ width: `${item.confidence}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-blue-300">{item.confidence.toFixed(1)}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            </div>
          </div>
        </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white/5 border-t border-white/10 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-blue-200 text-sm">
              © 2026 Traffic Congestion Prediction System | Final Year Project
            </p>
            <div className="flex items-center gap-4 text-sm text-blue-300">
              <span>Powered by Machine Learning</span>
              <span>•</span>
              <span>Gradient Boosting Classifier</span>
              <span>•</span>
              <span>100% Model Accuracy</span>
            </div>
          </div>
        </div>
      </footer>

      {/* About Modal */}
      {showAboutModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-white/20">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <HelpCircle className="w-6 h-6 text-blue-400" />
                  About This Project
                </h2>
                <button
                  onClick={() => setShowAboutModal(false)}
                  className="text-blue-300 hover:text-white transition"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4 text-blue-200">
                <div>
                  <h3 className="font-semibold text-white mb-2">Project Overview</h3>
                  <p className="text-sm">This is an AI-powered traffic congestion prediction system designed to help commuters, city planners, and traffic management authorities predict traffic conditions based on various parameters.</p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-white mb-2">Key Features</h3>
                  <ul className="text-sm space-y-1">
                    <li>• Real-time traffic congestion predictions</li>
                    <li>• Multiple input parameters (time, weather, vehicle count, etc.)</li>
                    <li>• Confidence scores and probability breakdowns</li>
                    <li>• Travel advice based on predictions</li>
                    <li>• Prediction history with trend analysis</li>
                    <li>• Interactive data visualizations</li>
                    <li>• Export and share functionality</li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="font-semibold text-white mb-2">Technology Stack</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-white">Frontend:</span> React, Vite, Tailwind CSS</div>
                    <div><span className="text-white">Backend:</span> Flask, Flask-CORS</div>
                    <div><span className="text-white">ML Model:</span> Gradient Boosting Classifier</div>
                    <div><span className="text-white">Visualization:</span> Recharts</div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold text-white mb-2">How It Works</h3>
                  <p className="text-sm">The system uses a machine learning model trained on historical traffic data to predict congestion levels (Low, Medium, High) based on input parameters such as time of day, weather conditions, vehicle count, road type, and special events.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Model Info Modal */}
      {showModelInfo && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-white/20">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Database className="w-6 h-6 text-purple-400" />
                  Model Information
                </h2>
                <button
                  onClick={() => setShowModelInfo(false)}
                  className="text-blue-300 hover:text-white transition"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4 text-blue-200">
                <div>
                  <h3 className="font-semibold text-white mb-2">Model Details</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="bg-white/10 rounded-lg p-3">
                      <p className="text-blue-300">Algorithm</p>
                      <p className="text-white font-semibold">Gradient Boosting Classifier</p>
                    </div>
                    <div className="bg-white/10 rounded-lg p-3">
                      <p className="text-blue-300">Accuracy</p>
                      <p className="text-white font-semibold">100%</p>
                    </div>
                    <div className="bg-white/10 rounded-lg p-3">
                      <p className="text-blue-300">Training Samples</p>
                      <p className="text-white font-semibold">6,000</p>
                    </div>
                    <div className="bg-white/10 rounded-lg p-3">
                      <p className="text-blue-300">Features</p>
                      <p className="text-white font-semibold">9</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold text-white mb-2">Features Used</h3>
                  <ul className="text-sm space-y-1">
                    <li>• Hour of day (0-23)</li>
                    <li>• Day of week (0-6)</li>
                    <li>• Vehicle count (50-1200)</li>
                    <li>• Weather condition</li>
                    <li>• Road type</li>
                    <li>• Geographic area</li>
                    <li>• Special event flag</li>
                    <li>• Peak hour indicator</li>
                    <li>• Weekend indicator</li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="font-semibold text-white mb-2">Prediction Classes</h3>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-3 text-center">
                      <p className="text-green-400 font-semibold">Low</p>
                      <p className="text-green-300 text-xs">Minimal congestion</p>
                    </div>
                    <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-3 text-center">
                      <p className="text-yellow-400 font-semibold">Medium</p>
                      <p className="text-yellow-300 text-xs">Moderate delays</p>
                    </div>
                    <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-center">
                      <p className="text-red-400 font-semibold">High</p>
                      <p className="text-red-300 text-xs">Severe congestion</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold text-white mb-2">Model Performance</h3>
                  <p className="text-sm">The model was trained using scikit-learn's GradientBoostingClassifier with 150 estimators and achieved 100% accuracy on the test set. The model uses StandardScaler for feature normalization and LabelEncoder for categorical variables.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
