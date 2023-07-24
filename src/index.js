"use strict";
import React from "react";
import Base from "@flownet/form-node-core/dist/two";
import TextField from "@mui/material/TextField";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import { CopyToClipboard } from 'react-copy-to-clipboard';
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';

const Alert = React.forwardRef(function Alert(props, ref) {
    return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});

export default (props) => {
    const [value, setValue] = React.useState(props.input?.value);

    const [state, setState] = React.useState({
        open: false,
        vertical: 'bottom',
        horizontal: 'center',
    });

    const handleValueChange = React.useCallback((event) => {
        setValue(event.target.value);
        if (props.input?.onChange)
            props.input.onChange({ value: event.target.value });
    });

    const handleClick = () => {
        setState({ ...state, open: true });
    };

    const handleClose = () => {
        setState({ ...state, open: false });
    };

    React.useEffect(() => {
        // form exports
        if (props.form) {
            props.form.setValue = (value) => setValue(value);
        }
    }, []);

    return (
        <Base {...props}>
            <TextField
                fullWidth
                autoFocus={true}
                disabled={props.input?.disabled || false}
                type={props.input?.type}
                multiline={props.input?.multiline || false}
                rows={props.input?.rows}
                maxRows={props.input?.maxRows || 5}
                minRows={props.input?.minRows || 1}
                required={props.input?.required || false}
                placeholder={props.input?.placeholder}
                variant={props.input?.variant || "standard"}
                value={value}
                onChange={handleValueChange}
                sx={{
                    width: "100%",
                    backgroundColor: "rgba(255,255,255,0.5)",
                    borderTopLeftRadius: "4px",
                    borderTopRightRadius: "4px",
                }}
                InputProps={{
                    readOnly: props.input?.readOnly || false,
                    endAdornment: props.input?.copy ? (
                        <InputAdornment position="end">
                            <React.Fragment>
                                <CopyToClipboard text={value} onCopy={handleClick}>
                                    <IconButton>
                                        <ContentCopyIcon />
                                    </IconButton>
                                </CopyToClipboard>
                                <Snackbar
                                    anchorOrigin={{ vertical: state.vertical, horizontal: state.horizontal }}
                                    open={state.open}
                                    onClose={handleClose}
                                    message="Copied!"
                                    key={state.vertical + state.horizontal}
                                >
                                    <Alert severity="success">Copied to clipboard!</Alert>
                                </Snackbar>
                            </React.Fragment>
                        </InputAdornment>
                    ) : undefined,
                    sx: {
                        fontSize: "calc(1.2vh + 1.2vw)",
                        paddingLeft: "4px",
                        paddingRight: "4px",
                        lineHeight: "calc(2vh + 2vw)",
                    },
                }}
            />
        </Base>
    );
};