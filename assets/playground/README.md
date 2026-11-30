# Playground sample photography

Downloaded 2026-11-30 from the Unsplash image CDN for non-business UI fixtures:

- Square, 480×480: https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=480&h=480&q=65
- Landscape, 640×360: https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=640&h=360&q=65
- Portrait, 320×480: https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=320&h=480&q=65

Source: Unsplash photography, https://unsplash.com/license . These are sample crops
for checking aspect ratios, not production records. JPEG assets are embedded by
build.py and converted once to Blob URLs by the Playground fixture configuration;
opening or stress-testing the application requires no external image request.
Invalid embedded PNG values intentionally test the broken-image state.
