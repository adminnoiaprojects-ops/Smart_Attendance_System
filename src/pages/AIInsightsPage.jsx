import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  BrainCircuit, Sparkles, Send, MessageSquare, User, 
  AlertTriangle, TrendingUp, Info
} from 'lucide-react'
import { CircularProgress } from '@mui/material'
import { GoogleGenerativeAI } from '@google/generative-ai'

import DashboardLayout from '../components/DashboardLayout'
import { useAttendanceData } from '../hooks/useAttendanceData'

const suggestionChips = [
  "Show students below 75% attendance",
  "Generate monthly attendance summary",
  "Which department has highest attendance?",
  "Identify attendance risks in CSE"
]

export default function AIInsightsPage() {
  const { data, loading, error } = useAttendanceData()
  const [query, setQuery] = useState('')
  const [messages, setMessages] = useState([])
  const [aiCards, setAiCards] = useState([])
  const [isAiLoading, setIsAiLoading] = useState(false)
  const [isInitializing, setIsInitializing] = useState(true)

  const prepareContextString = () => {
    const deptSummary = Object.values(data.departments).map(d => 
      `${d.name}: ${d.totalStudents} students, ${d.attendancePercentage}% avg attendance.`
    ).join(' ')
    
    const lowAttendance = data.studentsList.filter(s => s.attendanceValue < 75).map(s => `${s.name} (${s.id}, ${s.dept}): ${s.attendance}`).join(', ')

    return `
      System Context: You are SmartAttend.ai, an AI assistant analyzing live attendance data.
      Current Live Data Summary:
      Total Students: ${data.totalStudents}
      Overall Average Attendance: ${data.attendancePercentage}%
      Department Breakdown: ${deptSummary}
      Students below 75% attendance: ${lowAttendance || 'None'}
    `
  }

  useEffect(() => {
    if (loading || error) return;

    const generateInitialInsights = async () => {
      setIsInitializing(true)
      try {
        if (!import.meta.env.VITE_GEMINI_API_KEY) {
          throw new Error("Missing API Key");
        }
        
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${import.meta.env.VITE_GEMINI_API_KEY}`);
        const dataModels = await response.json();
        console.log("AVAILABLE MODELS API RETURNED:", dataModels);
        const availableModelNames = dataModels.models ? dataModels.models.map(m => m.name.replace('models/', '')) : [];
        const exactMatches = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-pro'];
        const chosenModel = exactMatches.find(m => availableModelNames.includes(m)) || availableModelNames.find(m => m.includes('2.5') && (m.includes('pro') || m.includes('flash'))) || 'gemini-2.5-flash';
        console.log("CHOSEN MODEL:", chosenModel);

        const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY)
        const model = genAI.getGenerativeModel({ model: chosenModel })

        if (data.totalStudents === 0) {
          setMessages([{
            role: 'assistant',
            content: "Hello! I am your AI Attendance Assistant. It looks like there are no student records in the database yet. Once users register and scan their faces, I can provide detailed insights."
          }])
          setIsInitializing(false)
          return
        }

        const context = prepareContextString()
        const prompt = `${context}
        Generate two brief, specific insights based strictly on this data. Format the response EXACTLY as a valid JSON array of two objects with these exact string keys: "title", "content" (the insight text), and "type" (must be exactly "positive" or "warning"). Do not include any markdown formatting, backticks, or comments. Just the raw JSON array.`
        
        const result = await model.generateContent(prompt)
        let responseText = result.response.text().trim()
        
        // Strip markdown backticks if Gemini includes them anyway
        if (responseText.startsWith('```')) {
          responseText = responseText.replace(/```json/i, '').replace(/```/g, '').trim()
        }
        
        try {
          const parsed = JSON.parse(responseText)
          setAiCards(parsed.map(card => ({
            title: card.title,
            content: card.content,
            icon: card.type === 'warning' ? AlertTriangle : TrendingUp,
            color: card.type === 'warning' ? "text-amber-600" : "text-green-600",
            bg: card.type === 'warning' ? "bg-amber-50" : "bg-green-50"
          })))
        } catch (e) {
          console.error("Failed to parse JSON:", responseText)
        }

        setMessages([{
          role: 'assistant',
          content: "Hello! I'm your Gemini AI Assistant. I've analyzed your live biometric database. Ask me anything about department performance or student attendance risks!"
        }])

      } catch (err) {
        console.error("AI Error:", err)
        let errorMsg = "Hello! I am running in limited mode. Please ensure VITE_GEMINI_API_KEY is added to your .env file to enable live data analysis."
        if (err.message && err.message.includes("503")) {
          errorMsg = "Hello! I'm sorry, but the Gemini AI service is currently experiencing extremely high demand. Please try asking your question again in a few minutes."
        }
        setMessages([{
          role: 'assistant',
          content: errorMsg
        }])
      } finally {
        setIsInitializing(false)
      }
    }

    generateInitialInsights()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, data.totalStudents])

  const handleSend = async (textToUse = query) => {
    if (!textToUse.trim() || isAiLoading) return
    
    const userMessage = { role: 'user', content: textToUse }
    setMessages(prev => [...prev, userMessage])
    setQuery('')
    setIsAiLoading(true)
    
    try {
      if (!import.meta.env.VITE_GEMINI_API_KEY) {
        throw new Error("Missing API Key");
      }

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${import.meta.env.VITE_GEMINI_API_KEY}`);
      const dataModels = await response.json();
      const availableModelNames = dataModels.models ? dataModels.models.map(m => m.name.replace('models/', '')) : [];
      const exactMatches = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-pro'];
      const chosenModel = exactMatches.find(m => availableModelNames.includes(m)) || availableModelNames.find(m => m.includes('2.5') && (m.includes('pro') || m.includes('flash'))) || 'gemini-2.5-flash';

      const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY)
      const model = genAI.getGenerativeModel({ model: chosenModel })

      const context = prepareContextString()
      const chatHistory = messages.map(m => `${m.role === 'user' ? 'User' : 'System'}: ${m.content}`).join('\n')
      
      const prompt = `
        ${context}
        
        Chat History:
        ${chatHistory}
        
        User: ${textToUse}
        
        Reply accurately and concisely based ONLY on the data provided above. Do not invent student names.
      `
      
      const result = await model.generateContent(prompt)
      const text = result.response.text()
      
      setMessages(prev => [...prev, { role: 'assistant', content: text }])
    } catch (err) {
      console.error(err)
      let replyMsg = "Sorry, I encountered an error communicating with Gemini. Ensure your API key is correct."
      if (err.message && err.message.includes("503")) {
        replyMsg = "Sorry, the Gemini AI service is currently overloaded with high demand. Please try again in a few moments."
      }
      setMessages(prev => [...prev, { role: 'assistant', content: replyMsg }])
    } finally {
      setIsAiLoading(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
          <CircularProgress color="secondary" />
          <p className="text-gray-500">Loading AI Assistant and syncing live records...</p>
        </div>
      </DashboardLayout>
    )
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 text-red-600 p-6 rounded-2xl border border-red-200">
          <h2 className="text-xl font-bold mb-2">Error loading data</h2>
          <p>{error.message}</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
        {/* Content Area */}
        <div className="flex-grow overflow-y-auto w-full">
          
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Gemini AI Analytics</h1>
            <p className="text-gray-500 text-sm">Powered by real-time Firestore attendance records.</p>
          </div>

          {/* AI Insights Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {isInitializing ? (
              <div className="col-span-2 flex items-center justify-center p-8 bg-purple-50 rounded-2xl border border-purple-100">
                <CircularProgress size={24} className="mr-3 text-purple-600" />
                <span className="text-purple-700 font-medium">Gemini is analyzing your live data...</span>
              </div>
            ) : aiCards.length > 0 ? (
              aiCards.map((card, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.bg} ${card.color}`}>
                      <card.icon size={20} />
                    </div>
                    <h3 className="font-bold text-gray-900">{card.title}</h3>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed">{card.content}</p>
                </div>
              ))
            ) : (
              <div className="col-span-2 flex items-center p-4 bg-gray-50 rounded-xl border border-gray-200 text-gray-500 text-sm">
                <Info size={18} className="mr-2" /> Initial insights could not be generated. You can still ask questions below.
              </div>
            )}
          </div>

          {/* Chat Interface */}
          <div className="bg-white rounded-3xl border border-purple-100 shadow-lg shadow-purple-500/5 flex flex-col h-[500px] overflow-hidden">
            
            {/* Chat Messages */}
            <div className="flex-grow p-6 overflow-y-auto space-y-6 bg-gradient-to-b from-white to-purple-50/30">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-gray-100 text-gray-600' : 'bg-gradient-primary text-white'}`}>
                    {msg.role === 'user' ? <User size={20} /> : <Sparkles size={20} />}
                  </div>
                  <div className={`p-4 rounded-2xl ${msg.role === 'user' ? 'bg-purple-600 text-white rounded-tr-none' : 'bg-white border border-gray-100 shadow-sm text-gray-800 rounded-tl-none'}`}>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
              {isAiLoading && (
                <div className="flex gap-4 max-w-[80%]">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm bg-gradient-primary text-white">
                    <Sparkles size={20} className="animate-spin" />
                  </div>
                  <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm text-gray-800 rounded-tl-none flex items-center">
                    <span className="flex gap-1">
                      <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></span>
                      <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                      <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-purple-100">
              
              {/* Suggestion Chips */}
              <div className="flex gap-2 overflow-x-auto pb-4 hide-scrollbar">
                {suggestionChips.map((chip, i) => (
                  <button 
                    key={i}
                    onClick={() => handleSend(chip)}
                    className="whitespace-nowrap px-4 py-1.5 rounded-full bg-purple-50 text-purple-700 border border-purple-100 text-xs font-medium hover:bg-purple-100 transition-colors flex items-center gap-1.5"
                  >
                    <MessageSquare size={12} />
                    {chip}
                  </button>
                ))}
              </div>

              {/* Input Box */}
              <div className="relative">
                <input 
                  type="text" 
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask Gemini about live attendance data..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-4 pr-12 py-4 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  disabled={isAiLoading}
                />
                <button 
                  onClick={() => handleSend()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center transition-colors shadow-md disabled:opacity-50"
                  disabled={!query.trim() || isAiLoading}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
            
          </div>
        </div>
    </DashboardLayout>
  )
}
