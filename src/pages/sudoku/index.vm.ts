import { action, computed, makeObservable, observable } from 'mobx';
import { generateArray, groupArray, shuffle } from '~/common/utils';

export const DEFAULT_SIZE = 4;
export const EMPTY_VALUE = -1;
export const DEFAULT_WIDTH = 80;
export const DEFAULT_HEIGHT = 80;

export enum CellType {
    CLUE = 'clue',
    SPACE = 'space',
}

export interface ICellProps {
    index: number;
    value: number;
    type: CellType;
}

export interface ClueAnswer {
    cells: ICellProps[];
    answer: { [key: number]: number };
}

export const getCnName = (size: number): string => {
    switch (size) {
        case 2:
            return '二';
        case 3:
            return '三';
        case 4:
            return '四';
        case 5:
            return '五';
        case 6:
            return '六';
        case 7:
            return '七';
        case 8:
            return '八';
        case 9:
            return '九';
        default:
            return `${size}`;
    }
};

export const getGridArrayNum = (size: number): number[] => {
    switch (size) {
        case 2:
            return [1, 2, 3, 4, 8, 12, 16];
        case 3:
            return [1, 3, 6, 9];
        case 4:
            return [1, 2, 4, 6];
        case 5:
        case 6:
            return [1, 2];
        case 7:
        case 8:
        case 9:
            return [1];
        default:
            return [1];
    }
};

const validateClue = (clue: number[], size: number): boolean => {
    const arrs = groupArray(clue, size);
    for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
            if (arrs.length !== size || arrs[row].length !== size) {
                return false;
            }
            const rows = arrs[row].slice(0, col);
            const cols = arrs.slice(0, row).map((arr) => arr[col]);
            const value = arrs[row][col];
            if (value === undefined || rows.includes(value) || cols.includes(value)) {
                return false;
            }
        }
    }
    return true;
};

const createClue = (size: number) => {
    const candidates = shuffle(generateArray(size));
    const tmpClue = groupArray(generateArray(size * size, EMPTY_VALUE), size);
    let passed = true;
    for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
            const rows = new Set(tmpClue[row].slice(0, col));
            const cols = new Set(tmpClue.slice(0, row).map((arr) => arr[col]));
            const base = shuffle(candidates.filter((val) => !rows.has(val) && !cols.has(val)));
            if (base.length === 2 && col === size - 1 - 1) {
                // 倒数第二列，处理特殊情况，减少无解情况
                const nextCols = new Set(tmpClue.slice(0, row).map((arr) => arr[col + 1]));
                base.sort((a, b) => (nextCols.has(a) && !nextCols.has(b) ? -1 : 1));
            } else if (base.length === 0) {
                // 暴力生成，可能会出现无解的情况
                passed = false;
                break;
            }
            tmpClue[row][col] = base[0];
        }
        if (!passed) {
            break;
        }
    }
    const clue = shuffle(tmpClue).flat();
    passed = validateClue(clue, size);
    if (!passed) {
        console.error('Clue generation failed, try again.');
        return createClue(size);
    }
    return clue;
};

const createPosArr = (size: number, level: number) => {
    let tmpPosArr = generateArray(size * size).map((v) => v - 1);
    const resetArr = [];
    while (resetArr.length < level && tmpPosArr.length > 0) {
        resetArr.push(tmpPosArr[0]);
        tmpPosArr = shuffle(tmpPosArr.slice(1));
    }
    return resetArr;
};

const createClueAndAnswer = (
    size: number = DEFAULT_SIZE,
    level: number = DEFAULT_SIZE,
): ClueAnswer => {
    const clue = createClue(size);
    const cells = clue.map((value: number, index: number) => {
        return {
            value,
            index,
            type: CellType.CLUE,
        } as ICellProps;
    });
    const resetArr = createPosArr(size, level);
    const answer: { [key: number]: number } = {};
    resetArr.forEach((pos) => {
        answer[pos] = clue[pos];
        cells[pos].value = EMPTY_VALUE; // 第pos个格子挖空
        cells[pos].type = CellType.SPACE;
    });
    return { cells, answer } as ClueAnswer;
};

const createEmptyClue = (size: number = DEFAULT_SIZE): ClueAnswer => {
    const cells = generateArray(size * size, EMPTY_VALUE).map((value: number, index: number) => {
        return {
            value,
            index,
            type: CellType.SPACE,
        } as ICellProps;
    });
    const answer: { [key: number]: number } = {};
    return { cells, answer } as ClueAnswer;
};

export class IndexVM {
    constructor(size: number = DEFAULT_SIZE, level: number = DEFAULT_SIZE, gridNum: number = 1) {
        makeObservable(this);
        this.size = size;
        this.level = level;
        this.gridNum = gridNum;
        this.init();
    }

    @observable
    size: number = DEFAULT_SIZE;

    @observable
    level: number = DEFAULT_SIZE;

    @observable
    gridNum: number = 1;

    @observable
    currentIndexes: number[] = [];

    @observable
    clueAnswers: ClueAnswer[] = [];

    @observable
    answerVisible: boolean = false;

    @observable
    preview: boolean = false;

    @computed
    get grids(): number[] {
        return generateArray(this.gridNum).map((v) => v - 1);
    }

    @action
    setSize = (size: number) => {
        this.size = size;
    };

    @action
    setLevel = (level: number) => {
        this.level = level;
    };

    @action
    setGridNum = (gridNum: number) => {
        this.gridNum = gridNum;
    };

    @action
    setCurrentIndex = (grid: number, idx: number) => {
        this.currentIndexes[grid] = idx;
    };

    @action
    fillCellValue = (grid: number, val: number) => {
        this.clueAnswers[grid].cells[this.currentIndexes[grid]].value = val;
    };

    @action
    reset = () => {
        this.grids.forEach((v) => {
            this.setCurrentIndex(v, EMPTY_VALUE);
        });
    };

    @action
    init = async (): Promise<void> => {
        this.reset();
        this.clueAnswers = this.grids.map((_) => createClueAndAnswer(this.size, this.level));
    };

    @action
    onAgain = () => {
        this.init();
    };

    @action
    onCustom = () => {
        this.reset();
        this.clueAnswers = this.grids.map((_) => createEmptyClue(this.size));
    };

    @action
    openPreview = () => {
        this.preview = true;
        this.answerVisible = false;
        this.cleanSolve();
    };

    @action
    closePreview = () => {
        this.preview = false;
    };

    @action
    cleanSolve = () => {
        this.clueAnswers.forEach((clueAnswer, grid) => {
            Object.entries(clueAnswer.answer).forEach(([key, _]) => {
                const idx = Number.parseInt(key);
                this.clueAnswers[grid].cells[idx].value = EMPTY_VALUE;
            });
        });
    };

    @action
    showSolve = () => {
        this.clueAnswers.forEach((clueAnswer, grid) => {
            Object.entries(clueAnswer.answer).forEach(([key, val]) => {
                const idx = Number.parseInt(key);
                this.clueAnswers[grid].cells[idx].value = val;
            });
        });
    };

    @action
    toggleSolve = () => {
        this.reset();
        this.answerVisible = !this.answerVisible;
        if (this.answerVisible) {
            this.showSolve();
        } else {
            this.cleanSolve();
        }
    };

    @action
    checkAnswer = (): string => {
        this.reset();
        let message = '';
        this.clueAnswers.forEach((clueAnswer, grid) => {
            const passed = validateClue(
                clueAnswer.cells.map((cell) => cell.value),
                this.size,
            );
            if (!passed) {
                message += `第${grid + 1}组答案有误\n`;
            }
        });
        return message;
    };
}
