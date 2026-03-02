import fs from 'node:fs/promises';

// Basic plan includes only 50 requests per month.
// API TO Subscribe https://rapidapi.com/belchiorarkad-FqvHs2EDOtP/api/english-premiere-league1

// The teams below sometimes makes surprise results, leading to big coefficients and giving possibility to win some money from betting.
// The idea of the task is to check the statistics (for example the 2024-2025 season), and check what is the percentage of the matches where they finish draw.
const APIKEY = '89b1f75e9fmshd3d4613e1b24d10p15dbc9jsn3bd7fa27e5c5';
const APIHOST = 'english-premiere-league1.p.rapidapi.com';

/**
 * This is the minute where its highly recommended to make a cash out. Becese the score often got chnged after this minute and I lose the cash.
 * Cash out at that minute return around 80% from the real prize. Example: bet 4 euro, at coef 3. The real prize is 12 euro, but cashout would be round 10.
 */
let cashOutMinute = 85;
let season = 2024;

/**
 * These are the the six grand teams accoridng to me and most football staticians.
 * https://en.wikipedia.org/wiki/Big_Six_(Premier_League)
 */
const bigSixTeams = [{
    id: 359,
    name: "Arsenal"
}, {
    id: 382,
    name: "Manchester city"
}, {
    id: 360,
    name: "Manchester United"
}, {
    id: 363,
    name: "Chelsea"
}, {
    id: 364,
    name: "Liverpool"
}, {
    id: 367,
    name: "Tottenham"
}];

let totalStats = {
    totalMatches: 38 * bigSixTeams.length,
    totalDraws: 0,
    totalCashOutGames: 0,
}

let totalStatsExcldingBigSix = {
    totalMatches: 28 * bigSixTeams.length,
    totalDraws: 0,
    totalCashOutGames: 0,
}

for (const team of bigSixTeams) {

    await getMatchesForTeam(team.id, season).then(matches => {
        let totalMatches = matches.length;
        let drawMatches = matches.filter(m => m.isDraw).length;
        let cashOutMatches = matches.filter(m => m.cashOutGame).length;

        let drawMatchesExcludingBigSix = matches.filter(m => !m.isBigSixMatch && m.isDraw).length;
        let cashOutMatchesExcludingBigSix = matches.filter(m => !m.isBigSixMatch && m.cashOutGame).length;

        console.log('For Team: ' + team.name);
        console.log('Total matches: ' + totalMatches);
        console.log('Draw matches: ' + drawMatches);
        console.log('Draw matches excluding games between bigSix: ' + drawMatchesExcludingBigSix);
        console.log('Matches with cash out possibility: ' + cashOutMatches);

        totalStats.totalDraws += drawMatches;
        totalStats.totalCashOutGames += cashOutMatches;

        totalStatsExcldingBigSix.totalDraws += drawMatchesExcludingBigSix;
        totalStatsExcldingBigSix.totalCashOutGames += cashOutMatchesExcludingBigSix;
    });
}

console.log('Total stats:');
console.log('Total matches: ' + totalStats.totalMatches);
console.log('Draw matches: ' + totalStats.totalDraws);
console.log('Matches with cash out possibility: ' + totalStats.totalCashOutGames);

console.log('Total stats excluding big six matches:');
console.log('Total matches: ' + totalStatsExcldingBigSix.totalMatches);
console.log('Draw matches: ' + totalStatsExcldingBigSix.totalDraws);
console.log('Matches with cash out possibility excluding big six: ' + totalStatsExcldingBigSix.totalCashOutGames); 


async function getMatchesForTeam(teamId, season) {
    const filename = `S${season}-T${teamId}.json`;
    let url = `https://${APIHOST}/team/results?teamId=${teamId}&season=${season}`;
    var data = await fetchData(filename, url);

    if (data.events?.length !== 38) {
        throw new Error(`Unexpected number of matches for team ${teamId} in season ${season}`);
    }

    let matchStats = [];

    for (const match of data.events || []) {
        // There are alwasy two teams in a match. if less ot more -> exception
        if (match.competitions.competitors.length !== 2) {
            throw new Error(`Unexpected number of teams in match ${match.id}`);
        }

        console.log(`Processing match ${matchStats.length + 1} / 38`)

        let singleMatchStat = {
            cashOutGame: false,
            isDraw: false,
            isBigSixMatch: false,
        };

        let teamId1 = +match.competitions.competitors[0].team.id;
        let teamId2 = +match.competitions.competitors[1].team.id;

        let score1 = +match.competitions.competitors[0].score.value;
        let score2 = +match.competitions.competitors[1].score.value;
        
        singleMatchStat.isBigSixMatch = bigSixTeams.some(team => team.id === teamId1)
            && bigSixTeams.some(team => team.id === teamId2);
        singleMatchStat.isDraw = score1 === score2;

        if (!singleMatchStat.isDraw) {
            let gameDetailsUrl = `https://${APIHOST}/summary?gameId=${match.id}`;

            let gameDetails = await fetchData(`matches/game-${match.id}.json`, gameDetailsUrl);

            // I do not care which team is host and away, only if the result was draw near the end of the match.
            let currentScore = 0;

            // I hope the events are ordered like a timeline.
            for (const goalEvent of gameDetails.competitions[0].details) {
                let scoreMinute = Math.ceil(goalEvent.clock.value / 60)
                if (scoreMinute >= cashOutMinute && currentScore === 0) {
                    // bingo, this match was for cash out, but need to check final score
                    singleMatchStat.cashOutGame = true;
                }

                if (+goalEvent.team.id === teamId) {
                    // the current team scored.
                    currentScore++;
                } else {
                    currentScore--;
                }
            }

            singleMatchStat.cashOutGame &&= currentScore !== 0;

        }

        matchStats.push(singleMatchStat);
    }

    return matchStats;
}

function fetchData(fileName, url) {
    return fs.readFile(fileName, 'utf8')
        .then(data => JSON.parse(data))
        .catch(async err => {

            // To not spam the API, add some delay between requests, not the best place to add this one, but it is ok for this task.
            // Source - https://stackoverflow.com/a/41957152
            let delay = ms => new Promise(resolve => setTimeout(resolve, ms));
            console.log(`Fetching data from API for ${url}...`);
            await delay(1000);


            // err means file not found
            var response = await fetch(url, {
                headers: {
                    'x-rapidapi-host': APIHOST,
                    'x-rapidapi-key': APIKEY
                }
            });

            const data = await response.json();
            await fs.writeFile(fileName, JSON.stringify(data, null, 2), 'utf8');
            return data
        });
}