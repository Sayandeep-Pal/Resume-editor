import React from 'react';

function SuggestionList({ suggestions, onApplySuggestion }) {
    return (
        <div>
            <h2 className="text-xl font-semibold mb-2">Suggestions:</h2>
            <ul>
                {suggestions.map((suggestion, index) => (
                    <li key={index} className="mb-2 flex items-center justify-between">
                        <span>- {suggestion}</span>
                        <button
                            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-1 px-2 rounded focus:outline-none focus:shadow-outline text-sm"
                            onClick={() => onApplySuggestion(suggestion)}
                        >
                            Apply
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default SuggestionList;