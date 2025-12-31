import React, { useEffect, useRef } from 'react';
import * as monaco from 'monaco-editor';

// Set up Monaco Editor worker
const MONACO_WORKER_BASE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.50.0/min/vs';

function SQLEditor({ value, onChange }) {
  const editorRef = useRef(null);
  const editorInstance = useRef(null);

  useEffect(() => {
    // Configure Monaco Editor
    self.MonacoEnvironment = {
      getWorkerUrl: () => {
        return `data:text/javascript;charset=utf-8,${encodeURIComponent(
          `self.MonacoEnvironment = { baseUrl: '${MONACO_WORKER_BASE_URL}' }; importScripts('${MONACO_WORKER_BASE_URL}/base/base.js');`
        )}`;
      }
    };

    if (editorRef.current && !editorInstance.current) {
      editorInstance.current = monaco.editor.create(editorRef.current, {
        value: value || 'SELECT * FROM table_name;',
        language: 'sql',
        theme: 'vs-dark',
        automaticLayout: true,
        fontSize: 14,
        fontFamily: 'Consolas, "Courier New", monospace',
        minimap: { enabled: false },
        lineNumbers: 'on',
        wordWrap: 'on',
        scrollBeyondLastLine: false,
        bracketPairColorization: {
          enabled: true
        }
      });

      editorInstance.current.onDidChangeModelContent(() => {
        const newValue = editorInstance.current.getValue();
        onChange(newValue);
      });
    }

    return () => {
      // Cleanup on unmount
    };
  }, [onChange]);

  useEffect(() => {
    // Sync external value changes
    if (editorInstance.current && value !== editorInstance.current.getValue()) {
      editorInstance.current.setValue(value);
    }
  }, [value]);

  return <div className="sql-editor" ref={editorRef} />;
}

export default SQLEditor;
