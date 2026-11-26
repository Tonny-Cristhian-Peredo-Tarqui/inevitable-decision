/**
 * ============================================================================
 * MEDIA + MESSAGES  (edit this file to customize the game)
 * ============================================================================
 * 1) YOUR OWN PHOTOS: put them in assets/images/cats/ and assets/images/dogs/
 *    and list their paths in LOCAL_* below. Files that don't exist are skipped.
 *    If NO local photo loads, the game uses the online backup photos (REMOTE_*).
 *    If those fail too, it shows a friendly emoji placeholder (never a broken image).
 *
 * 2) MESSAGES: [c]word[/c] = comparative (blue)   [s]word[/s] = superlative (gold)
 * ============================================================================
 */
window.DI_MEDIA = {
  LOCAL_CATS: [
    "assets/images/cats/cat-1.jpg",
    "assets/images/cats/cat-2.jpg",
    "assets/images/cats/cat-3.jpg",
    "assets/images/cats/cat-4.jpg",
    "assets/images/cats/cat-5.jpg",
    "assets/images/cats/cat-6.jpg"
  ],
  LOCAL_DOGS: [
    "assets/images/dogs/dog-1.jpg",
    "assets/images/dogs/dog-2.jpg",
    "assets/images/dogs/dog-3.jpg",
    "assets/images/dogs/dog-4.jpg",
    "assets/images/dogs/dog-5.jpg",
    "assets/images/dogs/dog-6.jpg"
  ],

  // Online backup photos (Unsplash). Replace them with your own files when you can.
  REMOTE_CATS: [
    "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1495360010541-f48722b34f7d?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1519052537078-e6302a4968d4?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?auto=format&fit=crop&w=800&q=80"
  ],
  REMOTE_DOGS: [
    "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1561037404-61cd46aa615b?auto=format&fit=crop&w=800&q=80"
  ],

  // Ironic messages shown every time the dog button escapes.
  TAUNTS: [
    "Are you sure? Waking up at 6 AM is [c]earlier[/c] than any human deserves.",
    "Error 404: Peace of mind not found. Cats are [c]quieter[/c] than dogs.",
    "Dogs are [c]louder[/c] than cats... and your neighbors are [c]angrier[/c] than ever.",
    "Your sofa is [c]cleaner[/c] and [c]softer[/c] without dog hair. Think about it.",
    "The cat button is getting [c]bigger[/c] and [c]more comfortable[/c]. Just saying.",
    "Cats are [s]the most elegant[/s] pets on Earth. Dogs are... enthusiastic.",
    "Walking in the rain is [c]worse[/c] than sleeping in. Much [c]worse[/c].",
    "Access denied by the Supreme Feline Council: you are [c]smarter[/c] than this!",
    "Cleaning muddy paws is [s]the worst[/s] chore of the weekend.",
    "A cat's purr is [c]better[/c] than any alarm clock.",
    "Nice try! But the dog button is [c]smaller[/c] and [c]faster[/c] than you.",
    "Cats are [s]the calmest[/s], [s]the cleanest[/s] and [s]the cutest[/s] choice.",
    "Chewed shoes: [s]the most expensive[/s] hobby of a dog owner.",
    "Cats make [s]the best[/s] roommates: no walks, no stress.",
    "This is [s]the easiest[/s] decision of your life. Click the cat!"
  ]
};
