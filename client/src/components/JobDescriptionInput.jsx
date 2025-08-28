import React from 'react';

function JobDescriptionInput({ setJobDescriptionText }) {
    return (
        <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Job Description:</label>
            <textarea
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                rows="10"
                placeholder="Paste the job description here"
                onChange={(e) => setJobDescriptionText(e.target.value)}
            ></textarea>
        </div>
    );
}

export default JobDescriptionInput;