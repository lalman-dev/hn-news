# HN Portal — Product design direction

## Product intent
Make Hacker News feel like a deliberate reading product rather than a raw link aggregator. The interface should help readers scan, compare, save and enter discussions with minimal friction.

## Visual identity
- **Character:** calm, precise, curious, editorial, contemporary.
- **Palette:** mineral green-black ink, chalk-green surfaces, quiet botanical neutrals and a restrained acid-lime signal.
- **Typography:** Space Grotesk for display hierarchy; DM Sans for reading; IBM Plex Mono for compact labels and metadata.
- **Composition:** strong typographic scale, asymmetrical lead story, ordered reading list, fine structural rules and purposeful whitespace.
- **Avoid:** generic cards everywhere, stock photography, decorative gradients, orange Hacker News imitation, unnecessary motion.

## Core tokens
| Token | Light | Dark |
|---|---|---|
| Canvas | `#f3f5ef` | `#101a16` |
| Surface | `#fbfcf8` | `#17231d` |
| Primary ink | `#17251f` | `#edf3e9` |
| Secondary ink | `#3d5047` | `#c3d0c4` |
| Muted ink | `#718077` | `#8b9c8e` |
| Rule | `#dce4d9` | `#2b3c32` |
| Signal | `#b8e85a` | `#c5f36b` |

## Hierarchy
1. Page identity and editorial context.
2. A single lead story with clear title, source and social proof.
3. A numbered, scannable stream of remaining stories.
4. Search, category navigation and saved stories remain easy to reach.
5. Story detail prioritizes the title, source link and discussion.

## Interaction principles
- Keep the source story and discussion routes unchanged.
- Keep bookmarks local-only and preserve existing bookmark storage.
- Use motion to clarify entrance and state changes, never as decoration.
- Visible focus states, readable contrast, reduced-motion support and touch-friendly targets are required.
- Mobile uses native-feeling, single-column reading patterns and bottom navigation.

## Implementation stages
- Stage 1: design tokens, typography, responsive navigation and home-page hierarchy.
- Stage 2: detail, category, search and saved-page visual consistency.
- Stage 3: native mobile feed, search, saved and discussion consistency.
- Stage 4: responsive/accessibility polish and regression verification.
