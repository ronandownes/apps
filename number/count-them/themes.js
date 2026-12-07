'use strict';

// Each entry names one physical unit and its plural. The first entry opens its theme.
const themes = [
  { id: 'christmas', name: 'Christmas', objects: [
    { art: 'present', unit: 'present', plural: 'presents', first: 5 },
    { art: 'bauble', unit: 'bauble', plural: 'baubles' },
    { art: 'bell', unit: 'bell', plural: 'bells' },
    { art: 'christmas-tree', unit: 'Christmas tree', plural: 'Christmas trees' },
    { art: 'snowflake', unit: 'snowflake', plural: 'snowflakes' },
    { art: 'star', unit: 'star', plural: 'stars' },
    { art: 'candy-cane', unit: 'candy cane', plural: 'candy canes' }
  ] },
  { id: 'easter', name: 'Easter', objects: [
    { art: 'easter-egg', unit: 'Easter egg', plural: 'Easter eggs', first: 5 },
    { art: 'easter-bunny', unit: 'bunny', plural: 'bunnies' },
    { art: 'easter-basket', unit: 'basket', plural: 'baskets' }
  ] },
  { id: 'simple', name: 'Simple things', objects: [
    { art: 'pea', unit: 'pea', plural: 'peas', first: 6 },
    { art: 'button', unit: 'button', plural: 'buttons', first: 4 },
    { art: 'flower', unit: 'flower', plural: 'flowers', first: 5 }
  ] },
  { id: 'halloween', name: 'Halloween', objects: [
    { art: 'pumpkin', unit: 'pumpkin', plural: 'pumpkins' },
    { art: 'bat', unit: 'bat', plural: 'bats' },
    { art: 'witch-hat', unit: 'hat', plural: 'hats' },
    { art: 'sweet', unit: 'sweet', plural: 'sweets' },
    { art: 'ghost', unit: 'ghost', plural: 'ghosts' }
  ] },
  { id: 'beach', name: 'At the beach', objects: [
    { art: 'beach-ball', unit: 'beach ball', plural: 'beach balls' },
    { art: 'shell', unit: 'shell', plural: 'shells' },
    { art: 'parasol', unit: 'parasol', plural: 'parasols' },
    { art: 'surfboard', unit: 'surfboard', plural: 'surfboards' }
  ] },
  { id: 'mountains', name: 'Out for a walk', objects: [
    { art: 'rucksack', unit: 'rucksack', plural: 'rucksacks' },
    { art: 'boot', unit: 'boot', plural: 'boots' },
    { art: 'trail-sign', unit: 'trail sign', plural: 'trail signs' },
    { art: 'cairn', unit: 'cairn', plural: 'cairns', context: 'Each pile of stones is one cairn.' }
  ] },
  { id: 'park', name: 'In the park', objects: [
    { art: 'bench', unit: 'bench', plural: 'benches' },
    { art: 'kite', unit: 'kite', plural: 'kites' },
    { art: 'bike', unit: 'bike', plural: 'bikes' },
    { art: 'tree', unit: 'tree', plural: 'trees' }
  ] },
  { id: 'barbecue', name: 'At a barbecue', objects: [
    { art: 'burger', unit: 'burger', plural: 'burgers', first: 4 },
    { art: 'skewer', unit: 'skewer', plural: 'skewers' },
    { art: 'corn', unit: 'corn cob', plural: 'corn cobs' },
    { art: 'spatula', unit: 'spatula', plural: 'spatulas' }
  ] },
  { id: 'history', name: 'Stone Age', objects: [
    { art: 'mammoth', unit: 'mammoth', plural: 'mammoths', first: 3 },
    { art: 'spear', unit: 'spear', plural: 'spears' },
    { art: 'bead', unit: 'shell bead', plural: 'shell beads' }
  ] },
  { id: 'geography', name: 'Geography', objects: [
    { art: 'map-pin', unit: 'map pin', plural: 'map pins', question: 'How many map pins?', context: 'Each pin marks a fieldwork site.' },
    { art: 'volcano', unit: 'volcano', plural: 'volcanoes' },
    { art: 'compass', unit: 'compass', plural: 'compasses' },
    { art: 'eiffel-tower', unit: 'Eiffel Tower model', plural: 'Eiffel Tower models' },
    { art: 'rain-gauge', unit: 'rain gauge', plural: 'rain gauges', context: 'A rain gauge collects rainfall at one location.' }
  ] },
  { id: 'cross-curricular', name: 'Cross-curricular', objects: [
    { art: 'screen', unit: 'screen', plural: 'screens', fixed: 4, reveal: 'A bank analyst uses four screens connected to one computer to compare figures.' },
    { art: 'test-tube', unit: 'test tube', plural: 'test tubes', context: 'Science. Each tube holds one sample.' },
    { art: 'music-note', unit: 'note', plural: 'notes', context: 'Music. Count each note once.' },
    { art: 'paintbrush', unit: 'paintbrush', plural: 'paintbrushes', context: 'Art. Count the brushes laid out for painting.' },
    { art: 'dongle', unit: 'USB dongle', plural: 'USB dongles', context: 'Computing. Each dongle plugs into a USB port.' }
  ] },
  { id: 'english', name: 'English', objects: [
    { art: 'poetry-book', unit: 'poetry book', plural: 'poetry books', first: 6 },
    { art: 'theatre-mask', unit: 'theatre mask', plural: 'theatre masks' },
    { art: 'newspaper', unit: 'newspaper', plural: 'newspapers' }
  ] },
  { id: 'bronze', name: 'Bronze Age', objects: [
    { art: 'bronze-axe', unit: 'bronze axe', plural: 'bronze axes' },
    { art: 'bead', unit: 'shell bead', plural: 'shell beads' }
  ] },
  { id: 'renaissance', name: 'Renaissance', objects: [
    { art: 'paintbrush', unit: 'paintbrush', plural: 'paintbrushes' },
    { art: 'poetry-book', unit: 'book', plural: 'books' },
    { art: 'compass', unit: 'compass', plural: 'compasses' }
  ] },
  { id: 'australia', name: 'Australia', objects: [
    { art: 'kangaroo', unit: 'kangaroo', plural: 'kangaroos', first: 5 }
  ] },
  { id:'pets', name:'Pets', objects:[{art:'dog',unit:'dog',plural:'dogs'},{art:'cat',unit:'cat',plural:'cats'},{art:'pet-fish',unit:'fish',plural:'fish'},{art:'tortoise',unit:'tortoise',plural:'tortoises'}] },
  { id:'farm', name:'On the farm', objects:[{art:'sheep',unit:'sheep',plural:'sheep'},{art:'cow',unit:'cow',plural:'cows'},{art:'hay-bale',unit:'hay bale',plural:'hay bales'}] },
  { id:'farm-machinery', name:'Farm machinery', objects:[{art:'tractor',unit:'tractor',plural:'tractors'},{art:'farm-trailer',unit:'trailer',plural:'trailers'}] },
  { id:'building', name:'Building site', objects:[{art:'digger',unit:'digger',plural:'diggers',question:'How many diggers?'},{art:'traffic-cone',unit:'traffic cone',plural:'traffic cones'}] },
  { id:'allotment', name:'Growing vegetables', objects:[{art:'carrot',unit:'carrot',plural:'carrots'},{art:'spade',unit:'spade',plural:'spades'},{art:'shovel',unit:'shovel',plural:'shovels'},{art:'potato',unit:'potato',plural:'potatoes'},{art:'pea',unit:'pea',plural:'peas'}] },
  { id: 'everyday', name: 'Everyday', objects: [
    { art: 'mobile', unit: 'mobile', plural: 'mobiles', first: 6 },
    { art: 'sheep', unit: 'sheep', plural: 'sheep', question: 'How many sheep are in the field?', first: 5 },
    { art: 'apple', unit: 'apple', plural: 'apples', question: 'How many apples are in the bucket?', first: 3 },
    { art: 'mackerel', unit: 'mackerel', plural: 'mackerel', question: 'How many mackerel are on the line?', first: 4 },
    { art: 'bird', unit: 'bird', plural: 'birds', question: 'How many birds are in the sky?' },
    { art: 'potato', unit: 'potato', plural: 'potatoes', first: 5 },
    { art: 'controller', unit: 'controller', plural: 'controllers' },
    { art: 'football', unit: 'football', plural: 'footballs' },
    { art: 'shoe', unit: 'trainer', plural: 'trainers' },
    { art: 'headphones', unit: 'headset', plural: 'headsets' },
    { art: 'keys', unit: 'key', plural: 'keys' },
    { art: 'bottle', unit: 'bottle', plural: 'bottles', question: 'How many water bottles?' }
  ] }
];
const scenes = themes.flatMap(theme => theme.objects.map(object => ({
  question: `How many ${object.plural}?`, theme: theme.id, ...object
})));
