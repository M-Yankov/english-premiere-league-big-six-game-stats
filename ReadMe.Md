# Sample integration with english-premiere-league1.p.rapidapi.com


### Target 

Using matches only of [BigSixTeams](https://en.wikipedia.org/wiki/Big_Six_(Premier_League))  
What is the count of matches end in a draw?  
How many matches were draw before 85' min, and then a team won?

Using the API allows to programmatically exclude matches between two teams of BigSix (a match between two team of BigSix is more expected to be draw).  
Betting on draw results when a **single** team from BigSix plays has potential big prize (depending on coefficient).

After take results for 2024 season and cash-out at 85 min if match is draw:
```plain
Total matches: 228
Draw matches: 54
Matches with cash out possibility: 20
Total stats excluding big six matches:
Total matches: 168
Draw matches: 38
Matches with cash out possibility excluding big six: 18
```

- The first value is from all matches of BigSix (including between them): `6 * 38`  
- Of the count above how many ends in a draw.
- `228 - 54 = 174`. How many of them was draw at the 85' min. (if bet on draw is winning, it could be cashed out early 80% of final reward)
- The last three numbers are same but **excluding** matches between BigSix. Example Chelsea - Arsenal.

**The Strategy**: It's simple. Bet on draw every match *separately, equal amount* which includes a team from BigSix. If both teams are from BigSix a decision depends on the coef. Example:
```
Arsenal - Redding - **X** - 5 Euro
Portsmouth - Chelsea - **X** - 5 Euro
West ham - Manchester United - **X** 5 euro
Liverpool - Southampton **X** 5 euro
Manchester City - Tottenham if coef. is above 4 bet, else skip
```
Total bet 20 euro.   
Expectation money returns (_Let's say all coefficients are 4_):
```
1 Match guessed - 20 euro in return (covering the initial bet)
2 matches guessed - 40 euro (20 prize)
3 matches guessed  - 60 euro
4 matches guessed
```

After adding money to the numbers stats above it turns out that is not a winning strategy:
- 228 matches * 5 euro = 1140
- 54 matches finished draw at average coef. 4 * 5 = 1080 (if cashout every match it will around 800)
  - adding the possibility cash out games: 20 * 20 = 400 , which makes in total 1200 - 1400

- Almost same for the games excluding matches between bigSix, but the matches with cashout are more.


