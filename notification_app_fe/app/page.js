'use client'

import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Tabs,
  Tab,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  Chip,
  Pagination,
  Alert,
  CircularProgress
} from '@mui/material'

const BACKEND_URL = 'http://localhost:5000'

function TabPanel({ children, value, index }) {
  return value === index ? <Box sx={{ py: 3 }}>{children}</Box> : null
}

export default function Home() {
  const [tabValue, setTabValue] = useState(0)
  const [token, setToken] = useState('')
  const [notifications, setNotifications] = useState([])
  const [priorityNotifications, setPriorityNotifications] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [filter, setFilter] = useState('')
  const [n, setN] = useState(10)
  const [total, setTotal] = useState(0)

  const [authData, setAuthData] = useState({
    email: '',
    name: '',
    mobileNo: '',
    githubUsername: '',
    rollNo: '',
    accessCode: '',
    clientID: '',
    clientSecret: ''
  })

  const handleRegister = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${BACKEND_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authData)
      })
      const data = await res.json()
      if (res.ok) {
        setAuthData({ ...authData, clientID: data.clientID, clientSecret: data.clientSecret })
      } else {
        setError(data.error || 'Registration failed')
      }
    } catch (e) {
      setError('Registration error')
    }
    setLoading(false)
  }

  const handleAuth = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${BACKEND_URL}/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authData)
      })
      const data = await res.json()
      if (res.ok) {
        setToken(data.access_token)
      } else {
        setError(data.error || 'Auth failed')
      }
    } catch (e) {
      setError('Auth error')
    }
    setLoading(false)
  }

  const fetchNotifications = async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({
        limit: '10',
        page: page.toString()
      })
      if (filter) params.append('notification_type', filter)

      const res = await fetch(`${BACKEND_URL}/notifications?${params}`, {
        headers: { 'Authorization': token }
      })
      const data = await res.json()
      if (res.ok) {
        setNotifications(data.notifications)
        setTotal(data.total)
      } else {
        setError(data.error || 'Fetch failed')
      }
    } catch (e) {
      setError('Fetch error')
    }
    setLoading(false)
  }

  const fetchPriorityNotifications = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${BACKEND_URL}/notifications/priority?n=${n}`, {
        headers: { 'Authorization': token }
      })
      const data = await res.json()
      if (res.ok) {
        setPriorityNotifications(data.notifications)
      } else {
        setError(data.error || 'Fetch failed')
      }
    } catch (e) {
      setError('Fetch error')
    }
    setLoading(false)
  }

  useEffect(() => {
    if (token && tabValue === 0) fetchNotifications()
  }, [token, page, filter, tabValue])

  useEffect(() => {
    if (token && tabValue === 1) fetchPriorityNotifications()
  }, [token, n, tabValue])

  const getPriorityColor = (type) => {
    switch (type) {
      case 'Placement': return 'error'
      case 'Result': return 'warning'
      case 'Event': return 'info'
      default: return 'default'
    }
  }

  if (!token) {
    return (
      <Container maxWidth="md" sx={{ mt: 5 }}>
        <Typography variant="h4" gutterBottom>Campus Notifications</Typography>
        
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>Register</Typography>
          <TextField fullWidth label="Email" sx={{ mb: 2 }} 
            value={authData.email} onChange={(e) => setAuthData({...authData, email: e.target.value})} />
          <TextField fullWidth label="Name" sx={{ mb: 2 }}
            value={authData.name} onChange={(e) => setAuthData({...authData, name: e.target.value})} />
          <TextField fullWidth label="Mobile" sx={{ mb: 2 }}
            value={authData.mobileNo} onChange={(e) => setAuthData({...authData, mobileNo: e.target.value})} />
          <TextField fullWidth label="GitHub Username" sx={{ mb: 2 }}
            value={authData.githubUsername} onChange={(e) => setAuthData({...authData, githubUsername: e.target.value})} />
          <TextField fullWidth label="Roll No" sx={{ mb: 2 }}
            value={authData.rollNo} onChange={(e) => setAuthData({...authData, rollNo: e.target.value})} />
          <TextField fullWidth label="Access Code" sx={{ mb: 2 }}
            value={authData.accessCode} onChange={(e) => setAuthData({...authData, accessCode: e.target.value})} />
          <Button variant="contained" onClick={handleRegister} disabled={loading}>
            {loading ? <CircularProgress size={20} /> : 'Register'}
          </Button>
        </Box>

        {authData.clientID && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>Authenticate</Typography>
            <Button variant="contained" onClick={handleAuth} disabled={loading}>
              {loading ? <CircularProgress size={20} /> : 'Get Token'}
            </Button>
          </Box>
        )}

        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      </Container>
    )
  }

  return (
    <Container maxWidth="md" sx={{ mt: 5 }}>
      <Typography variant="h4" gutterBottom>Campus Notifications</Typography>
      
      <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
        <Tab label="All Notifications" />
        <Tab label="Priority Inbox" />
      </Tabs>

      <TabPanel value={tabValue} index={0}>
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Filter</InputLabel>
            <Select value={filter} label="Filter" onChange={(e) => setFilter(e.target.value)}>
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Event">Event</MenuItem>
              <MenuItem value="Result">Result</MenuItem>
              <MenuItem value="Placement">Placement</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {loading ? <CircularProgress /> : (
          <>
            {notifications.map((notif) => (
              <Card key={notif.ID} sx={{ mb: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Chip label={notif.Type} color={getPriorityColor(notif.Type)} size="small" />
                    <Typography variant="caption">{notif.Timestamp}</Typography>
                  </Box>
                  <Typography variant="body1">{notif.Message}</Typography>
                </CardContent>
              </Card>
            ))}
            
            <Pagination 
              count={Math.ceil(total / 10)} 
              page={page} 
              onChange={(e, p) => setPage(p)}
              sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}
            />
          </>
        )}
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center' }}>
          <TextField 
            label="Top N" 
            type="number" 
            value={n} 
            onChange={(e) => setN(parseInt(e.target.value))}
            sx={{ width: 100 }}
          />
          <Button variant="contained" onClick={fetchPriorityNotifications}>Refresh</Button>
        </Box>

        {loading ? <CircularProgress /> : (
          priorityNotifications.map((notif) => (
            <Card key={notif.ID} sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Chip label={notif.Type} color={getPriorityColor(notif.Type)} size="small" />
                  <Typography variant="caption">{notif.Timestamp}</Typography>
                </Box>
                <Typography variant="body1">{notif.Message}</Typography>
              </CardContent>
            </Card>
          ))
        )}
      </TabPanel>

      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
    </Container>
  )
}
