import csv
from transformers import pipeline

# ----------------- Full Base Intents + Variations -----------------
dataset = {
    "SCROLL_DOWN": ["scroll down", "move the page down", "go down", "scroll the screen down",
                    "take me lower", "move down", "page down", "slide down", "go further down", "bring the page lower"],

    "SCROLL_UP": ["scroll up", "move the page up", "go up", "scroll the screen up",
                  "take me higher", "move up", "page up", "slide up", "go further up", "bring the page higher"],

    "READ_SECTION": ["read this", "read the page", "read aloud", "read content", "start reading",
                     "read what’s on screen", "speak this page", "narrate this", "read text here", "tell me what’s written"],
    "REFRESH_PAGE": ["refresh", "reload page", "reload this tab", "refresh the site", "reload now",
                     "restart the page", "update the page", "reload browser", "refresh screen", "refresh this site"],
    "NEW_TAB": ["open new tab", "make a new tab", "create new tab", "start another tab", "new tab please",
                "add a tab", "launch a new tab", "open fresh tab", "create another tab", "one more tab"],
    "CLOSE_TAB": ["close tab", "close this tab", "shut this tab", "remove tab", "end tab",
                  "kill this tab", "close the current tab", "exit tab", "shut it down", "close browser tab"],
    "NEXT_TAB": ["next tab", "go to next tab", "move to the right tab", "switch to next tab", "show next tab",
                 "forward tab", "right tab", "next please", "change to next tab", "open next one"],
    "PREVIOUS_TAB": ["previous tab", "go back a tab", "last tab", "left tab", "switch to previous tab",
                     "go to earlier tab", "back one tab", "show last tab", "move left tab", "previous please"],
    "GO_BACK": ["go back", "back page", "go to last page", "return", "previous page",
                "take me back", "back please", "navigate back", "go back one step", "backtrack"],
    "GO_FORWARD": ["go forward", "next page", "forward please", "move ahead", "forward page",
                   "continue forward", "step forward", "navigate ahead", "forward tab/page", "move on"],
    "ZOOM_IN": ["zoom in", "enlarge page", "make bigger", "increase zoom", "bigger screen",
                "magnify", "zoom closer", "enlarge text", "zoom more", "bigger please"],
    "ZOOM_OUT": ["zoom out", "shrink page", "make smaller", "reduce zoom", "smaller screen",
                 "minimize view", "zoom back", "reduce size", "smaller text", "zoom less"],
    "FULL_SCREEN": ["fullscreen", "enter fullscreen", "make it fullscreen", "maximize screen", "show full screen",
                    "fullscreen mode", "go fullscreen", "expand screen", "large screen", "view fullscreen"],
    "EXIT_FULL_SCREEN": ["exit fullscreen", "leave fullscreen", "normal screen", "minimize fullscreen", "restore window",
                         "back to normal", "shrink fullscreen", "turn off fullscreen", "restore default size", "out of fullscreen"],
    "OPEN_GMAIL": ["open Gmail", "launch Gmail", "go to Gmail", "start Gmail", "open mail",
                   "check Gmail", "show Gmail", "Gmail please", "access Gmail", "go Gmail"],
    "OPEN_YOUTUBE": ["open YouTube", "launch YouTube", "go to YouTube", "start YouTube", "show YouTube",
                     "access YouTube", "play YouTube", "YouTube please", "bring up YouTube", "open videos"],
    "OPEN_GOOGLE": ["open Google", "launch Google", "go to Google", "start Google", "search on Google",
                    "Google please", "bring up Google", "access Google", "show Google", "open search"],
    "OPEN_FACEBOOK": ["open Facebook", "launch Facebook", "go to Facebook", "start Facebook", "show Facebook",
                      "access Facebook", "Facebook please", "open social", "bring up Facebook", "check Facebook"],
    "OPEN_INSTAGRAM": ["open Instagram", "launch Instagram", "go to Instagram", "start Instagram", "show Instagram",
                       "access Instagram", "Instagram please", "check Instagram", "bring up Instagram", "Insta open"],
    "OPEN_TWITTER": ["open Twitter", "launch Twitter", "go to Twitter", "start Twitter", "show Twitter",
                     "access Twitter", "Twitter please", "bring up Twitter", "check Twitter", "open X"],
    "OPEN_LINKEDIN": ["open LinkedIn", "launch LinkedIn", "go to LinkedIn", "start LinkedIn", "show LinkedIn",
                      "access LinkedIn", "LinkedIn please", "bring up LinkedIn", "check LinkedIn", "open jobs site"],
    "OPEN_WHATSAPP_WEB": ["open WhatsApp", "launch WhatsApp Web", "go to WhatsApp", "start WhatsApp", "show WhatsApp",
                          "access WhatsApp Web", "WhatsApp please", "check WhatsApp", "bring up WhatsApp", "open chats"],
    "OPEN_DRIVE": ["open Google Drive", "launch Drive", "go to Drive", "start Drive", "show Drive",
                   "access Google Drive", "Drive please", "bring up Drive", "open storage", "check Drive"],
    "OPEN_MAPS": ["open Google Maps", "launch Maps", "go to Maps", "start Maps", "show Maps",
                  "access Google Maps", "Maps please", "bring up Maps", "open navigation", "check Maps"],
    "OPEN_CALENDAR": ["open Calendar", "launch Calendar", "go to Calendar", "start Calendar", "show Calendar",
                      "access Calendar", "Calendar please", "bring up Calendar", "check Calendar", "open schedule"],
    "OPEN_NEWS": ["open news", "launch news", "go to news", "start news site", "show news",
                  "access news", "news please", "bring up news", "check headlines", "open articles"],
    "BOOKMARK_PAGE": ["bookmark page", "save this page", "add to bookmarks", "mark this site", "save bookmark",
                      "bookmark this", "store page", "add bookmark", "remember this page", "favorite this page"],
    "OPEN_BOOKMARKS": ["open bookmarks", "show bookmarks", "access bookmarks", "bring up bookmarks", "bookmarks please",
                       "load bookmarks", "display bookmarks", "get bookmarks", "see bookmarks", "view bookmarks"],
    "OPEN_DOWNLOADS": ["open downloads", "show downloads", "access downloads", "bring up downloads", "downloads please",
                       "check downloads", "load downloads", "get downloads", "view downloads", "see downloaded files"],
    "OPEN_SETTINGS": ["open settings", "launch settings", "go to settings", "show settings", "access settings",
                      "settings please", "bring up settings", "check settings", "load settings", "system settings"],
    "CLOSE_BROWSER": ["close browser", "exit browser", "shut down browser", "quit browser", "close everything",
                      "shut browser", "stop browser", "leave browser", "kill browser", "exit application"]
}

# ----------------- Load Paraphrasing Model -----------------
print("Loading paraphrasing model...")
paraphraser = pipeline("text2text-generation", model="Vamsi/T5_Paraphrase_Paws")

# ----------------- Expand Dataset -----------------
expanded_data = []

for intent, commands in dataset.items():
    for cmd in commands:
        expanded_data.append([cmd, intent])  # original command

        # Generate 5 paraphrases per command
        try:
            paraphrases = paraphraser(
                cmd,
                max_length=50,
                do_sample=True,
                top_k=50,
                num_return_sequences=5,
                num_beams=5   # ✅ FIXED: matches num_return_sequences
            )
            for p in paraphrases:
                expanded_data.append([p["generated_text"], intent])
        except Exception as e:
            print(f"Error paraphrasing '{cmd}': {e}")

# ----------------- Save to CSV -----------------
with open("commands_dataset_expanded.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(["command", "intent"])
    writer.writerows(expanded_data)

print("✅ Expanded dataset saved as commands_dataset_expanded.csv")
