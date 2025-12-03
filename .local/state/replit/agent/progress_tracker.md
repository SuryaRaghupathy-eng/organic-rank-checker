[x] 1. Install the required packages
[x] 2. Restart the workflow to see if the project is working
[x] 3. Verify the project is working using the feedback tool
[x] 4. Inform user the import is completed and they can start building, mark the import as completed using the complete_project_import tool

## Additional Changes Made
[x] 5. Simplified Search Engines step to only show Google (since Serper.dev only supports Google rankings)
   - Removed Bing, Yahoo, Yandex, and Baidu options from schema and UI
   - Streamlined the UI to focus on device type selection (Desktop/Mobile/Both)
   - Added note explaining rankings are tracked via Serper API

[x] 6. Changed ranking options from device types to ranking types
   - Updated schema: deviceType → rankingType with options "organic", "local", "both"
   - Organic: Standard search results based on SEO
   - Local: Location-based results (Google Maps, Local Pack)
   - Both: Track both organic and local rankings
   - Updated review step to display the new ranking type labels

[x] 7. Created comprehensive dashboard page (BrightLocal-style)
   - Project header with name, URL, location, timezone, ranking type badges
   - Key metrics cards: Average Position, Visibility Score, Top 10 Rankings, Keywords Tracked
   - Ranking Trend chart (7 days) with area chart visualization
   - Ranking Distribution breakdown (Position 1-3, 4-10, 11-20, 21+)
   - Keywords table with position, change indicators, type badges, search volume
   - Competitors section with external links

[x] 8. Added routing and navigation
   - Dashboard route: /projects/:id/dashboard
   - "View Dashboard" button on project success page
   - "View Demo" button in wizard header to access sample project dashboard

[x] 9. Created sample project for demo
   - Pre-populated project with 8 keywords, 3 competitors
   - Accessible via "View Demo" button or /projects/demo-project/dashboard

[x] 10. Integrated Serper API for real-time Google rankings
   - Created backend endpoint `/api/projects/:id/check-rankings` 
   - Added time frame selection (hour, day, week, month) to wizard
   - Dashboard "Check Rankings" button fetches live Google data
   - Shows your website position + competitor positions for each keyword
   - Handles not-found keywords gracefully (shows "Not found")
   - Time frame parameter (tbs) passed to Serper API

## Future Enhancements
- Store historical ranking data to show position changes over time
- Add local pack results support for local ranking type
- Implement scheduled automatic ranking checks
- Persist ranking data to survive page refresh
