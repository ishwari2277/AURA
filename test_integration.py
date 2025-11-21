"""
Test script to verify voice command system integration
Tests the complete pipeline without requiring actual voice input
"""

import json
from ws_send import send_intent

def test_command(command_text, expected_intent):
    """Simulate a command and send it to the extension"""
    print(f"\n{'='*60}")
    print(f"Testing: '{command_text}'")
    print(f"Expected Intent: {expected_intent}")
    print(f"{'='*60}")
    
    intent_payload = {
        "command": command_text,
        "intent": expected_intent,
        "confidence": 0.95
    }
    
    try:
        send_intent(intent_payload)
        print("✅ Command sent successfully!")
        return True
    except Exception as e:
        print(f"❌ Failed to send: {e}")
        return False

def run_test_suite():
    """Test various command categories"""
    
    test_commands = [
        # Navigation
        ("scroll down", "SCROLL_DOWN"),
        ("go back", "GO_BACK"),
        ("refresh page", "REFRESH_PAGE"),
        
        # Tabs
        ("new tab", "NEW_TAB"),
        ("close tab", "CLOSE_TAB"),
        ("next tab", "NEXT_TAB"),
        
        # Reading
        ("read this page", "READ_SECTION"),
        ("stop reading", "STOP_READING"),
        ("resume reading", "RESUME_READING"),
        
        # Website shortcuts
        ("open gmail", "OPEN_GMAIL"),
        ("open youtube", "OPEN_YOUTUBE"),
        
        # Search
        ("search google for cats", "SEARCH_GOOGLE"),
        ("search youtube for music", "SEARCH_YOUTUBE"),
        
        # YouTube controls
        ("play first video", "PLAY_YOUTUBE_VIDEO"),
        ("pause video", "STOP_YOUTUBE_VIDEO"),
        
        # Search results
        ("open first website", "OPEN_FIRST_WEBSITE"),
        ("open second result", "OPEN_SECOND_WEBSITE"),
        
        # Zoom
        ("zoom in", "ZOOM_IN"),
        ("zoom out", "ZOOM_OUT"),
        
        # Bookmark
        ("bookmark this page", "BOOKMARK_PAGE"),
    ]
    
    print("\n🧪 VOICE COMMAND SYSTEM TEST SUITE")
    print("="*60)
    print("Make sure ws_server.py is running and extension is loaded!")
    print("="*60)
    
    passed = 0
    failed = 0
    
    for command, intent in test_commands:
        if test_command(command, intent):
            passed += 1
        else:
            failed += 1
        
        # Small delay between tests
        import time
        time.sleep(0.5)
    
    print(f"\n{'='*60}")
    print(f"📊 TEST RESULTS")
    print(f"{'='*60}")
    print(f"✅ Passed: {passed}/{len(test_commands)}")
    print(f"❌ Failed: {failed}/{len(test_commands)}")
    print(f"{'='*60}\n")

if __name__ == "__main__":
    print("\n🎯 Voice-Based Web Accessibility - Integration Test")
    print("This script tests the communication between Python and Chrome Extension")
    print("\nPrerequisites:")
    print("1. WebSocket server running (python ws_server.py)")
    print("2. Chrome extension loaded and active")
    print("3. Chrome browser open with extension connected\n")
    
    input("Press Enter to start testing...")
    
    run_test_suite()
    
    print("\n💡 Check your browser to see if commands were executed!")
    print("💡 Check WebSocket server logs for message transmission")
