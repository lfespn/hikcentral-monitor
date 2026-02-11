import React, { useState, useEffect } from 'react';
import EventCard from './components/EventCard';
import { ShieldCheck, Filter, AlertCircle } from 'lucide-react';

function App() {
    const [events, setEvents] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [selectedDept, setSelectedDept] = useState('all');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filter Logic
    const filteredEvents = selectedDept === 'all'
        ? events
        : events.filter(e => e.orgName === selectedDept);

    const fetchEvents = async () => {
        try {
            const response = await fetch('/api/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ pageNo: 1, pageSize: 50 })
            });

            if (!response.ok) throw new Error('Failed to fetch');

            const data = await response.json();

            // Adjust based on actual API response structure. 
            // HikCentral often wraps list in data.list or data.rows
            const newEvents = data.list || data.data?.list || [];

            // Deduplicate logic if needed, or just replace stream logic
            setEvents(newEvents);

            // Extract unique departments
            const depts = [...new Set(newEvents.map(e => e.orgName).filter(Boolean))];
            setDepartments(prev => [...new Set([...prev, ...depts])]);

            setError(null);
        } catch (err) {
            console.error(err);
            setError('Connection Error: Is the backend running? check console.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
        const interval = setInterval(fetchEvents, 3000); // Poll every 3 seconds
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 p-6 font-sans">
            {/* Header */}
            <header className="mb-8 flex flex-col md:flex-row justify-between items-center border-b border-gray-700 pb-4">
                <div className="flex items-center mb-4 md:mb-0">
                    <div className="bg-blue-600 p-3 rounded-lg mr-4 shadow-lg shadow-blue-500/20">
                        <ShieldCheck className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-white">Security Monitor</h1>
                        <p className="text-gray-400 text-sm">Real-time Access Control Feed</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex items-center bg-gray-800 rounded-lg p-2 border border-gray-700">
                    <Filter className="w-5 h-5 text-gray-400 mr-2" />
                    <select
                        value={selectedDept}
                        onChange={(e) => setSelectedDept(e.target.value)}
                        className="bg-transparent text-white outline-none cursor-pointer min-w-[200px]"
                    >
                        <option value="all">Check All Departments</option>
                        {departments.map(dept => (
                            <option key={dept} value={dept}>{dept}</option>
                        ))}
                    </select>
                </div>
            </header>

            {/* Content */}
            <main>
                {error && (
                    <div className="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded-lg mb-6 flex items-center">
                        <AlertCircle className="w-6 h-6 mr-3" />
                        {error}
                    </div>
                )}

                {loading && events.length === 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-32 bg-gray-800 rounded-lg"></div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredEvents.map((event, index) => (
                            <EventCard key={event.eventId || index} event={event} />
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;
