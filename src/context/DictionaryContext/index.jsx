import { createContext, useState } from "react";

export const DictionaryContext = createContext();

export function DictionaryProvider({ children }) {
  const [savedWords, setSavedWords] = useState([]);

  function addWord(word, definition) {
    const exists = savedWords.some(
      (item) => item.word.toLowerCase() === word.toLowerCase(),
    );

    if (exists) return;

    setSavedWords((previousWords) => [
      ...previousWords,
      {
        word,
        phonetics: definition.phonetics || [],
        meanings: definition.meanings || [],
      },
    ]);
  }

  return (
    <DictionaryContext.Provider value={{ savedWords, addWord }}>
      {children}
    </DictionaryContext.Provider>
  );
}
