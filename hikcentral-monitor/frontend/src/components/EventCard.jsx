import React from 'react';
import { User, MapPin, Clock, LogIn, LogOut, Building } from 'lucide-react';

const EventCard = ({ event }) => {
    // Determine event type styles
    const isEntry = event.eventType === 'entry' || event.eventName?.toLowerCase().includes('entry');
    const borderColor = isEntry ? 'border-green-500' : 'border-red-500';
    const iconColor = isEntry ? 'text-green-400' : 'text-red-400';

    // Format time
    const timeString = new Date(event.eventTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    return (
        <div className={`bg-gray-800 rounded-lg p-4 border-l-4 ${borderColor} shadow-lg hover:bg-gray-750 transition-colors animate-fade-in`}>
            <div className="flex items-start space-x-4">
                {/* Photo */}
                <div className="flex-shrink-0">
                    {event.personId ? (
                        <img
                            src={`/api/photo/${event.personId}`}
                            alt={event.personName}
                            className="w-16 h-16 rounded-full object-cover border-2 border-gray-600"
                            onError={(e) => { e.target.src = 'https://via.placeholder.com/64?text=User' }}
                        />
                    ) : (
                        <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center border-2 border-gray-600">
                            <User className="w-8 h-8 text-gray-400" />
                        </div>
                    )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                        <h3 className="text-lg font-bold text-white truncate">{event.personName || 'Unknown Person'}</h3>
                        {isEntry ? <LogIn size={20} className={iconColor} /> : <LogOut size={20} className={iconColor} />}
                    </div>

                    <div className="mt-1 space-y-1">
                        <div className="flex items-center text-gray-300 text-sm">
                            <Building size={14} className="mr-2 text-gray-400" />
                            <span className="truncate">{event.orgName || 'No Department'}</span>
                        </div>
                        <div className="flex items-center text-gray-300 text-sm">
                            <MapPin size={14} className="mr-2 text-gray-400" />
                            <span className="truncate">{event.doorName || event.srcName || 'Unknown Door'}</span>
                        </div>
                        <div className="flex items-center text-gray-400 text-xs mt-2">
                            <Clock size={12} className="mr-1" />
                            <span>{timeString}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EventCard;
