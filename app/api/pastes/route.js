import { NextResponse } from 'next/server';
import { createPaste, getAllPastes } from '@/lib/paste-storage';
import { detectLanguage } from '@/lib/language-detector';
import { detectLanguageFromFilename } from '@/lib/filename-detector';

export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      content, 
      title, 
      language, 
      expiresIn,
      burnAfterReading,
      password,
      parentId,
      isPrivate,
      autoDetectLanguage,
      files
    } = body;

    // Support both single content and multi-file format
    if (!files && (!content || content.trim() === '')) {
      return NextResponse.json(
        { error: 'Content or files are required' },
        { status: 400 }
      );
    }

    let processedFiles = files;
    
    if (!processedFiles) {
      // Single file mode - backward compatibility
      let finalLanguage = language || 'plaintext';
      
      if (autoDetectLanguage) {
        const filenameDetection = detectLanguageFromFilename(title);
        if (filenameDetection) {
          finalLanguage = filenameDetection;
        } else {
          finalLanguage = detectLanguage(content);
        }
      }
      
      processedFiles = [{
        id: 'main',
        name: title || 'untitled.txt',
        content: content,
        language: finalLanguage
      }];
    } else {
      // Multi-file mode - detect language for each file if needed
      if (autoDetectLanguage) {
        processedFiles = files.map(file => {
          let detectedLanguage = file.language || 'plaintext';
          
          const filenameDetection = detectLanguageFromFilename(file.name);
          if (filenameDetection) {
            detectedLanguage = filenameDetection;
          } else if (file.content) {
            detectedLanguage = detectLanguage(file.content);
          }
          
          return {
            ...file,
            language: detectedLanguage
          };
        });
      }
    }

    const options = {
      burnAfterReading,
      password,
      parentId,
      isPrivate,
      files: processedFiles
    };

    // For backward compatibility, use first file's content and language
    const mainFile = processedFiles[0];
    const paste = createPaste(
      mainFile.content, 
      title || mainFile.name, 
      mainFile.language, 
      expiresIn, 
      options
    );

    return NextResponse.json(paste, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create paste' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const pastes = getAllPastes();
    return NextResponse.json(pastes);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch pastes' },
      { status: 500 }
    );
  }
}