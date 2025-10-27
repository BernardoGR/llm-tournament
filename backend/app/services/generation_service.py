"""
Service for generating LLM responses for tournament prompts.
"""

import hashlib
import os
import time
from typing import Optional, Tuple
from openai import OpenAI


class GenerationService:
    """Handles response generation for tournament prompts."""

    def __init__(self):
        """Initialize the generation service."""
        api_key = os.getenv("OPENAI_API_KEY")
        self.client = OpenAI(api_key=api_key) if api_key else None

    def generate_response(
        self,
        question: str,
        prompt_text: str,
        mode: str,
        manual_response: Optional[str] = None,
    ) -> Tuple[str, str, Optional[int]]:
        """
        Generate a response based on the mode.

        Args:
            question: The tournament question
            prompt_text: The prompt text
            mode: Generation mode (manual, llm, mock)
            manual_response: Optional manual response for manual mode

        Returns:
            Tuple of (response, source, latency_ms)
        """
        if mode == "manual":
            if manual_response:
                return manual_response, "manual", None
            else:
                # Fallback to mock for blank manual responses
                response = self._generate_mock_response(question, prompt_text)
                return response, "mock", None

        elif mode == "llm":
            try:
                return self._generate_llm_response(question, prompt_text)
            except Exception as e:
                # Fallback to mock on LLM failure
                print(f"LLM generation failed: {e}, falling back to mock")
                response = self._generate_mock_response(question, prompt_text)
                return response, "mock", None

        elif mode == "mock":
            response = self._generate_mock_response(question, prompt_text)
            return response, "mock", None

        else:
            raise ValueError(f"Invalid generation mode: {mode}")

    def _generate_llm_response(
        self, question: str, prompt_text: str
    ) -> Tuple[str, str, int]:
        """
        Generate response using OpenAI API.

        Returns:
            Tuple of (response, source, latency_ms)
        """
        if not self.client:
            raise ValueError("Set OPENAI_API_KEY")

        start_time = time.time()

        try:
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": prompt_text},
                    {"role": "user", "content": question},
                ],
                temperature=0,
                timeout=15.0,
            )

            latency_ms = int((time.time() - start_time) * 1000)
            content = response.choices[0].message.content

            return content, "llm", latency_ms

        except Exception as e:
            raise Exception(f"OpenAI API error: {str(e)}")

    def _generate_mock_response(self, question: str, prompt_text: str) -> str:
        """
        Generate deterministic mock response based on prompt hash.

        Args:
            question: The tournament question
            prompt_text: The prompt text

        Returns:
            Mock response string
        """
        # Create deterministic hash from prompt
        hash_input = f"{question}:{prompt_text}"
        hash_value = hashlib.md5(hash_input.encode()).hexdigest()[:8]

        # Generate response based on hash
        responses = [
            f"This is a mock response (ID: {hash_value}). The prompt asked about: {question[:50]}...",
            f"Mock answer {hash_value}: Here's a simulated response to your question about {question[:30]}...",
            f"[Test Response {hash_value}] This would be the LLM's answer discussing {question[:40]}...",
        ]

        # Use hash to pick a template deterministically
        template_idx = int(hash_value, 16) % len(responses)
        return responses[template_idx]
