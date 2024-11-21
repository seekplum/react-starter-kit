import { Button, Flex, message, Popover, Select, Typography } from 'antd';
import classNames from 'classnames';
import { Observer } from 'mobx-react-lite';
import * as React from 'react';
import { useReactToPrint } from 'react-to-print';
import { generateArray, groupArray, sleep } from '~/common/utils';
import { Div } from '~/components';

import styles from './index.scss';
import {
    CellType,
    DEFAULT_HEIGHT,
    DEFAULT_SIZE,
    DEFAULT_WIDTH,
    EMPTY_VALUE,
    getCnName,
    getGridArrayNum,
    type ICellProps,
    IndexVM,
} from './index.vm';

function getBorderClass(index: number, size: number): string {
    return classNames(
        styles.borderTop,
        styles.borderRight,
        index % size === 0 ? styles.borderLeft : '',
        index / size >= size - 1 ? styles.borderBottom : '',
    );
}

function Operator({ grid, vm }: { grid: number; vm: IndexVM }) {
    return (
        <Observer>
            {() => {
                const size = vm.size >= 5 ? 3 : 2;
                const arrs = groupArray(generateArray(vm.size), size).map((arr) => {
                    while (arr.length < size) {
                        arr.push(EMPTY_VALUE);
                    }
                    return arr;
                });

                return (
                    <Flex vertical className={styles.operator}>
                        {arrs.map((arr, row) => {
                            return (
                                <Flex key={row}>
                                    {arr.map((val: number, col: number) => {
                                        if (val > 0) {
                                            return (
                                                <Div
                                                    key={col}
                                                    className={classNames(
                                                        styles.opVal,
                                                        getBorderClass(row * size + col, size),
                                                    )}
                                                    onClick={() => {
                                                        vm.fillCellValue(grid, val);
                                                        vm.setCurrentIndex(grid, EMPTY_VALUE);
                                                    }}
                                                >
                                                    <Typography.Text
                                                        strong
                                                        style={{ fontSize: 20 }}
                                                    >
                                                        {val}
                                                    </Typography.Text>
                                                </Div>
                                            );
                                        }
                                        return (
                                            <Div
                                                key={col}
                                                className={classNames(
                                                    styles.opEmpty,
                                                    styles.borderTop,
                                                )}
                                            />
                                        );
                                    })}
                                </Flex>
                            );
                        })}
                    </Flex>
                );
            }}
        </Observer>
    );
}

function Cell({ vm, grid, cell }: { vm: IndexVM; grid: number; cell: ICellProps }) {
    const [open, setOpen] = React.useState(false);
    const isClue = React.useMemo(() => cell?.type === CellType.CLUE, [cell]);

    const handleOpenChange = React.useCallback(
        (val: boolean) => {
            if (isClue) {
                return;
            }
            setOpen(val);
            if (!val) {
                vm.setCurrentIndex(grid, EMPTY_VALUE);
            }
        },
        [vm, grid, isClue],
    );
    const handleClick = React.useCallback(() => {
        if (cell) {
            vm.setCurrentIndex(grid, cell.index);
        }
    }, [vm, grid, cell]);

    return (
        <Observer>
            {() => {
                return (
                    <Popover
                        content={<Operator grid={grid} vm={vm} />}
                        trigger="click"
                        open={open}
                        onOpenChange={handleOpenChange}
                    >
                        <Div
                            className={classNames(
                                styles.cell,
                                isClue || vm.preview ? '' : styles.space,
                                getBorderClass(cell.index, vm.size),
                            )}
                            onClick={() => {
                                if (!isClue) {
                                    handleClick();
                                }
                            }}
                            style={{ width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT }}
                        >
                            <Typography.Text
                                strong
                                type={isClue || vm.preview ? undefined : 'success'}
                                style={{ fontSize: 30 }}
                            >
                                {cell.value >= 0 ? cell.value : ''}
                            </Typography.Text>
                        </Div>
                    </Popover>
                );
            }}
        </Observer>
    );
}

function Options({ vm, handlePrint }: { vm: IndexVM; handlePrint: () => void }) {
    const [messageApi, contextHolder] = message.useMessage();

    const handleSubmit = React.useCallback(() => {
        const errMessage = vm.checkAnswer();
        if (errMessage) {
            messageApi.open({
                type: 'error',
                content: errMessage,
            });
        } else {
            messageApi.open({
                type: 'success',
                content: '太棒啦！答案全部正确！',
            });
        }
    }, [vm, messageApi]);

    return (
        <Observer>
            {() => {
                return (
                    <Flex vertical className={styles.options} gap={12}>
                        {contextHolder}
                        <Typography.Text strong>格数:</Typography.Text>
                        <Select
                            value={vm.size}
                            onChange={(value: number) => {
                                vm.setSize(value);
                                vm.setLevel(value);
                                vm.setGridNum(1);
                                vm.init();
                            }}
                            options={generateArray(9)
                                .filter((val) => val > 1)
                                .map((val) => {
                                    return {
                                        label: `${val} x ${val} ${getCnName(val)}宫格`,
                                        value: val,
                                    };
                                })}
                        />
                        <Typography.Text strong>难度:</Typography.Text>
                        <Select
                            value={vm.level}
                            onChange={(value: number) => {
                                vm.setLevel(value);
                                vm.init();
                            }}
                            options={generateArray(vm.size * vm.size)
                                .filter((val) => val > 1 && val < vm.size * vm.size)
                                .map((val) => {
                                    return { label: val, value: val };
                                })}
                        />
                        <Typography.Text strong>宫格数量:</Typography.Text>
                        <Select
                            value={vm.gridNum}
                            onChange={(value) => {
                                vm.setGridNum(value);
                                vm.init();
                            }}
                            options={getGridArrayNum(vm.size).map((val) => {
                                return { label: `${val}个`, value: val };
                            })}
                        />
                        <Button onClick={handleSubmit}>提交答案</Button>
                        <Button onClick={vm.toggleSolve}>
                            {vm.answerVisible ? '隐藏' : '显示'}答案
                        </Button>
                        <Button onClick={vm.onAgain}>重新生成</Button>
                        <Button onClick={vm.onCustom}>手动填题</Button>
                        <Typography.Text strong>格数:</Typography.Text>
                        <Button
                            type={vm.preview ? 'default' : 'primary'}
                            onClick={() => {
                                if (vm.preview) {
                                    vm.closePreview();
                                } else {
                                    vm.openPreview();
                                }
                            }}
                        >
                            {vm.preview ? '关闭' : '开启'}预览
                        </Button>
                        <Button
                            type="primary"
                            danger
                            onClick={() => {
                                vm.openPreview();
                                sleep(100).then(() => {
                                    handlePrint();
                                });
                            }}
                        >
                            打印
                        </Button>
                    </Flex>
                );
            }}
        </Observer>
    );
}

export default function SudokuPage() {
    const printContentRef = React.useRef<HTMLDivElement>(null);
    const vm = React.useMemo(() => new IndexVM(DEFAULT_SIZE, DEFAULT_SIZE, 1), []);

    const handlePrint = useReactToPrint({ contentRef: printContentRef });
    return (
        <Observer>
            {() => {
                return (
                    <Flex>
                        <Flex vertical ref={printContentRef} className={styles.printContainer}>
                            <Flex className={styles.header}>
                                <Flex className={styles.tips} justify="center">
                                    <Typography.Text strong>
                                        {getCnName(vm.size)}宫格数独练习
                                    </Typography.Text>
                                </Flex>
                                <Flex gap={120} className={styles.name}>
                                    <Typography.Text strong>姓名:</Typography.Text>
                                    <Typography.Text strong>班级:</Typography.Text>
                                </Flex>
                            </Flex>
                            <Flex gap={50} wrap justify="center" className={styles.sudokuContainer}>
                                {vm.clueAnswers.map((clueAnswer, grid) => {
                                    return (
                                        <Flex
                                            vertical
                                            key={grid}
                                            className={styles.gridContainer}
                                            style={{
                                                width: DEFAULT_WIDTH * vm.size + vm.size + 1,
                                                height: (DEFAULT_HEIGHT + 1) * vm.size + 1,
                                            }}
                                        >
                                            {groupArray(clueAnswer.cells, vm.size).map(
                                                (rowCells, row) => {
                                                    return (
                                                        <Flex key={row}>
                                                            {rowCells.map((cell, col) => {
                                                                return (
                                                                    <Cell
                                                                        key={row * vm.size + col}
                                                                        grid={grid}
                                                                        vm={vm}
                                                                        cell={cell}
                                                                    />
                                                                );
                                                            })}
                                                        </Flex>
                                                    );
                                                },
                                            )}
                                        </Flex>
                                    );
                                })}
                            </Flex>
                        </Flex>
                        <Options vm={vm} handlePrint={handlePrint} />
                    </Flex>
                );
            }}
        </Observer>
    );
}
