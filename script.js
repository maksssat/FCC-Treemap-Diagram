import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

let data;

const gamesData = await d3.json('https://cdn.freecodecamp.org/testable-projects-fcc/data/tree_map/video-game-sales-data.json');
const moviesData = await d3.json('https://cdn.freecodecamp.org/testable-projects-fcc/data/tree_map/movie-data.json');
const kickstarterData = await d3.json('https://cdn.freecodecamp.org/testable-projects-fcc/data/tree_map/kickstarter-funding-data.json');

data = gamesData;

const width = 960;
const height = 780;

const svg = d3.create('svg')
    .attr('id', 'svg')
    .attr('width', width)
    .attr('height', height)
    .attr('viewbox', [0, 0, width, height])
    .attr('style', 'max-width: 100%; height: auto');

//legend
const legend = d3.create('div')
    .attr('id', 'legend')
    .style('display', 'grid')
    .style('grid-template-columns', 'repeat(auto-fit, minmax(auto, 30%)')
    .style('grid-auto-rows', '20px')
    .style('gap', '10px')
    .style('padding', '20px')
    .style('width', '800px');

const color = d3.scaleOrdinal()
    .range(d3.schemePaired);

const updateRoot = (d) => {
    const hierarchy = d3.hierarchy(d)
        .sum(d => d.value)
        .sort((a, b) => b.value - a.value);

    const treemap = d3.treemap()
        .size([width, height])
        .padding(0.8);

    const root = treemap(hierarchy);

    const values = d3.group(root.leaves(), d => d.data.category).keys();

    return { root, values };
};

const renderTreemap = (root) => {

    //leaf
    const leaf = svg.selectAll('g')
        .data(root.leaves())
        .join(
            enter => enter.append("g"),
            update => update,
            exit => exit.remove()
        )
        .on('mouseenter', function (e, { data }) {

            const [x, y] = d3.pointer(e, document.body);

            d3.select('#tooltip')
                .style('top', `${y - 20}px`)
                .style('left', `${x + 20}px`);

            const tooltip = d3.create('div')
                .attr('id', 'tooltip')
                .attr('data-value', data.value)
                .attr('pointer-events', 'none')
                .style('position', 'absolute')
                .style('width', 'fit-content')
                .style('background', 'rgba(39, 39, 39, 0.8)')
                .style('border-radius', 10)
                .style('padding', '8px')
                .style('color', 'white')
                .html(`${data.name}<br>${data.category}<br>value:${data.value}`);

            d3.select('#container')
                .append(() => tooltip.node());

        })
        .on('mouseleave', () => {
            d3.select('#tooltip').remove();
        })
        .on('mousemove', (e) => {
            const [x, y] = d3.pointer(e, document.body);

            d3.select('#tooltip')
                .style('top', `${y - 20}px`)
                .style('left', `${x + 20}px`);
        })
        .call(selection => {
            selection.transition()
                .ease(d3.easeCircleOut)
                .duration(1500)
                .attr("transform", d => `translate(${d.x0},${d.y0})`)
                .attr('clip-path', (d, i) => `url(#${i})`);
        });

    //rect
    leaf.selectAll('rect')
        .data(d => [d])
        .join('rect')
        .attr('class', 'tile')
        .attr('data-name', ({ data }) => data.name)
        .attr('data-category', ({ data }) => data.category)
        .attr('data-value', ({ data }) => data.value)
        .attr('width', d => `${d.x1 - d.x0}px`)
        .attr('height', d => `${d.y1 - d.y0}px`)
        .attr('fill', d => color(d.data.category));

    //clipPath
    leaf.selectAll('defs')
        .data((d, i) => [{ ...d, _clipId: i }])
        .join('defs')
        .selectAll('clipPath')
        .data(d => [d])
        .join('clipPath')
        .attr('id', ({ _clipId }) => `${_clipId}`)
        .append('rect')
        .attr('width', d => `${d.x1 - d.x0}px`)
        .attr('height', d => `${d.y1 - d.y0}px`);

    //text
    leaf.selectAll('text')
        .data(d => [d])
        .join('text')
        .attr('x', 7)
        .attr('y', 20)
        .text(d => d.data.name)
        .style('font-size', '12px');

    const container = document.querySelector('#container');
    container.append(svg.node());

};

const renderLegend = (values) => {

    //legendItem
    const legendItem = legend.selectAll('div')
        .data(values)
        .join('div')
        .attr('class', 'legend-child')
        .style('display', 'flex')
        .style('align-items', 'center')
        .style('gap', '8px');

    legendItem.selectAll('svg')
        .data(d => [d])
        .join('svg')
        .style('width', '10px')
        .style('height', '10px')
        .selectAll('rect')
        .data(d => [d])
        .join('rect')
        .style('width', '10px')
        .style('height', '10px')
        .attr('fill', d => color(d))
        .attr('class', 'legend-item');

    legendItem.selectAll('p')
        .data(d => [d])
        .join('p')
        .text(d => d);

    const legendContainer = document.querySelector('#legend_container');
    legendContainer.append(legend.node());
};

const { root, values } = updateRoot(data);
renderTreemap(root);
renderLegend(values);

const dataName = ['games', 'movies', 'kickstarter'];

//button
d3.selectAll('.button')
    .data(dataName)
    .attr('data-name', d => d)
    .style('background-color', 'steelblue')
    .style('color', 'white')
    .style('border', 'none')
    .style('margin', '9px')
    .style('padding', '9px')
    .on('click', function () {
        let dataToSet;

        if (this.dataset.name === 'games') dataToSet = gamesData;
        else if (this.dataset.name === 'movies') dataToSet = moviesData;
        else if (this.dataset.name === 'kickstarter') dataToSet = kickstarterData;

        if (dataToSet === data) return;

        data = dataToSet;

        d3.select('#title')
            .text(() => {
                if (dataToSet === gamesData) return 'Video Game Sales';
                else if (dataToSet === moviesData) return 'Movie Sales';
                else if (dataToSet === kickstarterData) return 'Kickstarter Pledges';
            });

        d3.select('#description')
            .text(() => {
                if (dataToSet === gamesData) return 'Top 100 Most Sold Video Games Grouped by Platform';
                else if (dataToSet === moviesData) return 'Top 100 Highest Grossing Movies Grouped By Genre';
                else if (dataToSet === kickstarterData) return 'Top 100 Most Pledged Kickstarter Campaigns Grouped By Category';
            });

        const { root, values } = updateRoot(data);
        renderTreemap(root);
        renderLegend(values);
    });