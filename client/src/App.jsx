import React from 'react';
import ResumeEditor from './components/ResumeEditor';
import './index.css';

function App() {
    return (
        <div className="container mx-auto py-8">
            <h1 className="text-3xl font-bold mb-4">Resume Editor</h1>
            <ResumeEditor />
        </div>
    );
}

export default App;