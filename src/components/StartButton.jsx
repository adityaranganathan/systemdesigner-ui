import { Button, Icon } from '@chakra-ui/react';
import { BsPlayFill } from "react-icons/bs";
import { Panel } from 'reactflow';

const styles = {
    button: {
        position: "fixed",
        bottom: "0%",
        left: "50%",
        transform: "translate(-50%, 0%)",
        height: "60px",
        width: "60px",
    },
};

export function StartButton({ onClick, disabled }) {
    return (
        <Panel position="bottom-center">
            <Button style={styles.button} onClick={onClick} isDisabled={disabled} aria-label="Start simulation">
                <Icon as={BsPlayFill} boxSize={"1.75rem"} />
            </Button>
        </Panel>
    );
}