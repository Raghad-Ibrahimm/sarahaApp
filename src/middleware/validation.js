

export const validtion = (schema) => {

  return (req, res, next) => {
    let validtionError = [];
    for (const key of Object.keys(schema)) {
      const data = schema[key].validate(req[key],{ abortEarly : false })
      if (data?.error) {
        validtionError.push(data?.error?.details)
      }
    };
    if (validtionError.length) {
      return res.status(400).json({ message:"Validtion error",error: validtionError })
    };

    return next()

  }


}
