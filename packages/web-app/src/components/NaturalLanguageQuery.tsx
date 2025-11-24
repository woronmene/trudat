'use client';

import React, { useState } from 'react';
import { FiMessageSquare, FiSearch, FiZap } from 'react-icons/fi';
import { AnalyticsQuery } from './AnalyticsQueryBuilder';

interface NaturalLanguageQueryProps {
  onQueryGenerated: (query: AnalyticsQuery) => void;
}

export default function NaturalLanguageQuery({ onQueryGenerated }: NaturalLanguageQueryProps) {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [suggestions] = useState([
    "How many women from Lagos voted for option A?",
    "Show me votes from people under 30 years old",
    "What percentage of votes came from Abuja on March 15th?",
    "Compare voting patterns between men and women",
    "Which age group voted most for option B?",
    "Show votes from Lagos and Abuja grouped by gender",
    "How many votes came from Port Harcourt last week?",
    "Compare voting trends by location and age"
  ]);

  const parseNaturalLanguage = (text: string): AnalyticsQuery => {
    const query: AnalyticsQuery = {
      filters: {},
      groupBy: [],
      sortBy: { field: 'count', order: 'desc' }
    };

    const lowerText = text.toLowerCase();

    // Parse gender
    if (lowerText.includes('women') || lowerText.includes('female')) {
      query.filters.gender = ['female'];
    } else if (lowerText.includes('men') || lowerText.includes('male')) {
      query.filters.gender = ['male'];
    }

    // Parse age ranges
    if (lowerText.includes('under 18')) {
      query.filters.ageRanges = ['Under 18'];
    } else if (lowerText.includes('under 30') || lowerText.includes('18-24') || lowerText.includes('25-34')) {
      query.filters.ageRanges = ['18-24', '25-34'];
    } else if (lowerText.includes('over 50') || lowerText.includes('55-64') || lowerText.includes('65+')) {
      query.filters.ageRanges = ['55-64', '65+'];
    }

    // Parse locations
    const locations = ['lagos', 'abuja', 'port harcourt', 'kano', 'ibadan'];
    const foundLocations = locations.filter(loc => lowerText.includes(loc));
    if (foundLocations.length > 0) {
      query.filters.locations = foundLocations.map(loc => 
        loc === 'lagos' ? 'Lagos, Nigeria' :
        loc === 'abuja' ? 'Abuja, Nigeria' :
        loc === 'port harcourt' ? 'Port Harcourt, Nigeria' :
        loc === 'kano' ? 'Kano, Nigeria' :
        'Ibadan, Nigeria'
      );
    }

    // Parse poll options (assuming options are A, B, C, etc.)
    const optionMatch = lowerText.match(/option ([a-z])/i);
    if (optionMatch) {
      // This would need to be mapped to actual option IDs
      query.filters.options = [optionMatch[1].toUpperCase()];
    }

    // Parse dates
    const dateMatch = lowerText.match(/(march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})/i);
    if (dateMatch) {
      const month = dateMatch[1].toLowerCase();
      const day = parseInt(dateMatch[2]);
      const year = new Date().getFullYear();
      const monthIndex = ['january', 'february', 'march', 'april', 'may', 'june', 
                          'july', 'august', 'september', 'october', 'november', 'december'].indexOf(month);
      
      if (monthIndex !== -1) {
        const date = new Date(year, monthIndex, day);
        query.filters.dateRange = {
          start: date,
          end: date
        };
      }
    }

    // Parse grouping
    if (lowerText.includes('grouped by') || lowerText.includes('compare')) {
      if (lowerText.includes('gender')) {
        query.groupBy.push('gender');
      }
      if (lowerText.includes('age') || lowerText.includes('age group')) {
        query.groupBy.push('ageRange');
      }
      if (lowerText.includes('location')) {
        query.groupBy.push('location');
      }
      if (lowerText.includes('option')) {
        query.groupBy.push('option');
      }
    }

    // Parse sorting
    if (lowerText.includes('percentage')) {
      query.sortBy.field = 'percentage';
    } else if (lowerText.includes('count') || lowerText.includes('number')) {
      query.sortBy.field = 'count';
    }

    if (lowerText.includes('ascending') || lowerText.includes('lowest')) {
      query.sortBy.order = 'asc';
    } else if (lowerText.includes('descending') || lowerText.includes('highest')) {
      query.sortBy.order = 'desc';
    }

    return query;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsProcessing(true);
    
    // Simulate processing time
    setTimeout(() => {
      const query = parseNaturalLanguage(input);
      onQueryGenerated(query);
      setIsProcessing(false);
    }, 1000);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
  };

  return (
    <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <FiMessageSquare className="w-5 h-5 text-white" />
        <h3 className="text-lg font-semibold text-white">Natural Language Query</h3>
        <FiZap className="w-4 h-4 text-blue-400" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <div className="flex items-center gap-2">
            <FiSearch className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question like: 'How many women from Lagos voted for option A?'"
              className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              disabled={isProcessing}
            />
            <button
              type="submit"
              disabled={isProcessing || !input.trim()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Processing...
                </>
              ) : (
                <>
                  <FiSearch className="w-4 h-4" />
                  Ask
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Query Suggestions */}
      <div className="mt-6">
        <h4 className="text-sm font-medium text-gray-300 mb-3">Try these examples:</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => handleSuggestionClick(suggestion)}
              className="text-left p-3 bg-white/5 rounded-lg text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      {/* Query Capabilities */}
      <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <h4 className="text-blue-400 font-medium mb-2">What you can ask:</h4>
        <div className="text-sm text-gray-300 space-y-1">
          <div>• Filter by gender: "women", "men", "female", "male"</div>
          <div>• Filter by age: "under 30", "over 50", "18-24"</div>
          <div>• Filter by location: "Lagos", "Abuja", "Port Harcourt"</div>
          <div>• Filter by date: "March 15", "last week", "yesterday"</div>
          <div>• Group results: "grouped by gender", "compare by age"</div>
          <div>• Sort results: "highest percentage", "lowest count"</div>
        </div>
      </div>
    </div>
  );
} 