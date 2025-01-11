import React from "react";
import Layout from "@fnet/react-layout-asya";
import TextField from "@mui/material/TextField";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import { CopyToClipboard } from "react-copy-to-clipboard";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";

const Alert = React.forwardRef(function Alert(props, ref) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});

export default (props) => {
  // State for current input value
  const [value, setValue] = React.useState(props.input?.value || "");

  // State for the snackbar
  const [state, setState] = React.useState({
    open: false,
    vertical: "bottom",
    horizontal: "center",
  });

  // This function handles changes to the input value
  // We also call props.input?.onChange with the new value if it's provided
  const handleValueChange = React.useCallback((event) => {
    setValue(event.target.value);
    if (props.input?.onChange) {
      props.input.onChange({ value: event.target.value });
    }
  }, [props.input]);

  // This function is called when the user presses a key while focused on the TextField
  // If multiline is true => Control+Enter triggers onEnter
  // If multiline is false => Enter triggers onEnter
  const handleKeyDown = React.useCallback(
    (event) => {
      // If multiline:
      if (props.input?.multiline) {
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
          event.preventDefault();
          if (props.input?.onEnter) {
            props.input.onEnter(value);
          }
          setValue("");
        }
      } else {
        // If not multiline, plain Enter will finalize
        if (event.key === "Enter") {
          event.preventDefault();
          if (props.input?.onEnter) {
            props.input.onEnter(value);
          }
          setValue("");
        }
      }

    },
    [props.input, value]
  );

  // This function shows the snackbar when content is copied
  const handleClick = () => {
    setState({ ...state, open: true });
  };

  // This function closes the snackbar
  const handleClose = () => {
    setState({ ...state, open: false });
  };

  // If there's a form object in props, we attach a setValue method to it so that parent components
  // can set the value programmatically from the outside.
  React.useEffect(() => {
    if (props.form) {
      props.form.setValue = (val) => setValue(val);
    }
  }, [props.form]);

  return (
    <Layout {...props}>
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
        // We use onKeyDown to detect the Enter key
        onKeyDown={handleKeyDown}
        sx={{
          width: "100%",
          backgroundColor: "rgba(255,255,255,0.5)",
          borderTopLeftRadius: "4px",
          borderTopRightRadius: "4px",
        }}
        InputProps={{
          readOnly: props.input?.readOnly || false,
          endAdornment: props.input?.copy && (
            <InputAdornment position="end">
              <React.Fragment>
                <CopyToClipboard text={value} onCopy={handleClick}>
                  <IconButton>
                    <ContentCopyIcon />
                  </IconButton>
                </CopyToClipboard>
                <Snackbar
                  anchorOrigin={{
                    vertical: state.vertical,
                    horizontal: state.horizontal,
                  }}
                  open={state.open}
                  onClose={handleClose}
                  message="Copied!"
                  key={state.vertical + state.horizontal}
                >
                  <Alert severity="success">Copied to clipboard!</Alert>
                </Snackbar>
              </React.Fragment>
            </InputAdornment>
          ),
          sx: {
            fontSize: "calc(1.2vh + 1.2vw)",
            paddingLeft: "4px",
            paddingRight: "4px",
            lineHeight: "calc(2vh + 2vw)",
          },
        }}
      />
    </Layout>
  );
};