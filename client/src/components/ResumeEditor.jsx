import React, { useState, useRef } from 'react';
import JobDescriptionInput from './JobDescriptionInput';
import SuggestionList from './SuggestionList';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/build/pdf';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import mammoth from 'mammoth';

GlobalWorkerOptions.workerSrc = pdfWorker;

function ResumeEditor() {
    const [resumeText, setResumeText] = useState('');
    const [jobDescriptionText, setJobDescriptionText] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const resumeTextareaRef = useRef(null); // Ref for textarea

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const fileType = file.type;

        if (fileType === 'application/pdf') {
            const reader = new FileReader();
            reader.onload = async function() {
                const typedarray = new Uint8Array(this.result);

                const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
                let extractedText = '';
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const pageText = textContent.items.map(item => item.str).join(' ');
                    extractedText += pageText + '\n';
                }
                setResumeText(extractedText);
            };
            reader.readAsArrayBuffer(file);
        } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            const reader = new FileReader();
            reader.onload = async function(event) {
                const arrayBuffer = event.target.result;
                const { value } = await mammoth.extractRawText({ arrayBuffer });
                setResumeText(value);
            };
            reader.readAsArrayBuffer(file);
        } else {
            alert('Unsupported file type. Please upload a PDF or DOCX file.');
        }
    };

    const handleAnalyze = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/resume/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ resumeText: resumeText, jobDescriptionText: jobDescriptionText }),
            });

            if (response.status === 200) {
                const data = await response.json();
                console.log(data);
                setSuggestions(data.suggestions);
            } else {
                console.error('Failed to analyze resume:', response.statusText);
                setSuggestions(['Error analyzing resume.']);
            }
        } catch (error) {
            console.error('Error analyzing resume:', error);
            setSuggestions(['Error connecting to the server.']);
        }
    };

    const handleApplySuggestion = (suggestion) => {
        // Basic implementation: Appends the suggestion to the resume text.
        setResumeText(prevText => prevText + '\n' + suggestion);
        // Optionally, remove the suggestion from the list after applying it
        setSuggestions(prevSuggestions => prevSuggestions.filter(s => s !== suggestion));
    };

    const handleDownload = () => {
        const element = document.createElement("a");
        const file = new Blob([resumeText], {type: 'text/plain'});
        element.href = URL.createObjectURL(file);
        element.download = "optimized_resume.txt";
        document.body.appendChild(element); // Required for this to work in FireFox
        element.click();
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="block text-gray-700 text-sm font-bold mb-2">Upload Resume (PDF/DOCX):</label>
                <input
                    type="file"
                    accept=".pdf,.docx"
                    onChange={handleFileUpload}
                    className="mb-4"
                />
                <label className="block text-gray-700 text-sm font-bold mb-2">Or paste Resume Text:</label>
                <textarea
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    rows="10"
                    placeholder="Paste your resume text here"
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    ref={resumeTextareaRef}
                ></textarea>
            </div>
            <div>
                <JobDescriptionInput setJobDescriptionText={setJobDescriptionText} />
            </div>

            <div className="col-span-1 md:col-span-2">
                <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                        onClick={handleAnalyze}>
                    Analyze
                </button>
            </div>

            {suggestions.length > 0 && (
                <div className="col-span-1 md:col-span-2">
                    <SuggestionList suggestions={suggestions} onApplySuggestion={handleApplySuggestion} />
                </div>
            )}

            <div className="col-span-1 md:col-span-2">
                <button
                    className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                    onClick={handleDownload}
                >
                    Download Optimized Resume
                </button>
            </div>
        </div>
    );
}

export default ResumeEditor;